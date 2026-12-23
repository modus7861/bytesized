import { useEffect, useRef, useState } from "react";
import { cleanAnswer, isCorrect, type Answer } from "../../shared/grade";
import { milestone } from "../../shared/feats";
import { newProgress, returnsIn, review, stageOf, updateMisconception, WEAK, weight, type Progress } from "../../shared/srs";
import type { AttemptEvent, ScenarioRow } from "../../shared/types";
import { KIND, tagLabel } from "../data/tracks";
import { clearCheckpoint, getCheckpoint, getEvents, getMisc, getProgressFor, saveCheckpoint, saveEvent, saveMisc, saveProgress } from "../lib/bytesizedDb";
import { play } from "../lib/sound";
import Character, { HOSTS } from "./Character";
import Drill from "./Drills";
import Icon from "./Icon";
import { SampleBadge, Sources } from "./Status";

export type Result = { s: ScenarioRow; ok: boolean; progress: Progress | null; recovered: boolean; milestone: number | null };
const SURE = [["Guessing", 1, "g"], ["Fairly sure", 3, "f"], ["Certain", 5, "c"]] as const;

/** Single-key shortcuts can clash with speech control, so they can be switched off. */
const shortcutsOn = () => { try { return localStorage.getItem("bs:keys") !== "off"; } catch { return true; } };

function Scale({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) {
  return <div role="group" aria-label={label}><p className="font-bold">{label}</p>
    <div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={value === n} aria-label={`${n} of 5`} onClick={() => onPick(n)} className={`btn size-12 px-0 ${value === n ? "on" : ""}`}>{n}</button>)}</div>
    <p className="mt-1 flex max-w-[17rem] justify-between text-sm text-muted"><span>{low}</span><span>{high}</span></p></div>;
}

/** One incident: answer, lock in by saying how sure you are, then see the answer marked in place with the reasoning. */
export default function Player({ s, mode, why, last, onNext, onClose }: { s: ScenarioRow; mode: string; why?: string; last: boolean; onNext: (r: Result) => void; onClose: () => void }) {
  const [answer, setAnswer] = useState<Answer | null>(null); const [ok, setOk] = useState<boolean | null>(null);
  const [event, setEvent] = useState<AttemptEvent | null>(null); const [progress, setProgress] = useState<Progress | null>(null); const [saveErr, setSaveErr] = useState(""); const [won, setWon] = useState<{ recovered: boolean; milestone: number | null }>({ recovered: false, milestone: null });
  const started = useRef(Date.now()); const taps = useRef(0); const next = useRef<HTMLButtonElement>(null); const tag = s.payload.misconception_tag;
  useEffect(() => { let on = true; getCheckpoint(s.id).then(c => c?.state, () => []).then(v => { if (on) { started.current = Date.now(); setAnswer(cleanAnswer(s, v)); } }); return () => { on = false; }; }, [s]);
  useEffect(() => { if (ok === null) return; const desk = matchMedia("(min-width: 768px)").matches; if (!desk) window.scrollTo({ top: 0 }); next.current?.focus({ preventScroll: !desk }); }, [ok]);

  const host = HOSTS[s.cert_code].look; const [settled, setSettled] = useState(false); const box = useRef<HTMLElement>(null); const [keys, storeKeys] = useState(shortcutsOn); const close = useRef(onClose); close.current = onClose;
  const setKeys = (v: boolean) => { storeKeys(v); try { localStorage.setItem("bs:keys", v ? "on" : "off"); } catch { /* storage blocked */ } };
  useEffect(() => { const t = setTimeout(() => setSettled(true), 900); return () => clearTimeout(t); }, []); // the host greets you, then gets to work
  useEffect(() => {
    if (!keys) return;
    const press = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || (e.target as HTMLElement).closest?.("input, textarea, select")) return;
      const root = box.current?.parentElement; if (e.key === "Escape") return close.current();
      if (e.key === "Backspace") return [...root?.querySelectorAll<HTMLElement>("[data-remove]") ?? []].pop()?.click();
      if (/^[1-9a-z]$/i.test(e.key)) root?.querySelector<HTMLElement>(`[data-k="${e.key.toLowerCase()}"]`)?.click();
    };
    window.addEventListener("keydown", press); return () => window.removeEventListener("keydown", press);
  }, [keys]);

  const change = (a: Answer) => { taps.current++; play("tap"); setAnswer(a); saveCheckpoint(s.id, a).catch(() => {}); };
  const lock = async (confidence: number) => {
    if (ok !== null || !answer?.length) return;
    const good = isCorrect(s, answer); const end = Date.now(); setOk(good); navigator.vibrate?.(12); play("lock"); if (!good) play("miss");
    const e: AttemptEvent = { id: crypto.randomUUID(), cert_code: s.cert_code, slug: s.slug, kind: s.kind, misconception_tag: tag, mode, correct: good, confidence,
      duration_ms: end - started.current, interactions: taps.current, was_offline: !navigator.onLine, started_at: new Date(started.current).toISOString(), finished_at: new Date(end).toISOString(), app_version: __APP_VERSION__ };
    setEvent(e);
    let cue: "correct" | "mastered" | "milestone" = "correct";
    try {
      await clearCheckpoint(s.id);
      const p = review((await getProgressFor(s.id)) ?? newProgress(s.id), good, confidence); await saveProgress(p); setProgress(p);
      const was = (await getMisc()).find(x => x.cert_code === s.cert_code && x.misconception_tag === tag); const m = updateMisconception(was, s.cert_code, tag, good, confidence);
      if (m) await saveMisc(m);
      const reached = milestone(await getEvents(), e); const recovered = good && !!was && !!m && weight(was) >= WEAK && weight(m) < WEAK; setWon({ recovered, milestone: reached });
      cue = reached ? "milestone" : recovered || stageOf(p) === "mastered" ? "mastered" : "correct";
      await saveEvent(e);
    } catch { setSaveErr("This device is blocking storage, so this result was not saved."); }
    if (good) play(cue);
  };
  const rate = (p: Partial<AttemptEvent>) => { if (!event) return; const e = { ...event, ...p }; setEvent(e); saveEvent(e).catch(() => {}); };
  if (!answer) return null;
  const locked = ok !== null;

  return <div className="keys flex-1 pb-52 md:mx-auto md:w-full md:max-w-3xl md:px-10 md:pb-16">
    <section ref={box} className="motion-step space-y-5 px-4 py-6 md:px-0 md:pt-10">
      <div className="space-y-3"><div className="flex items-start gap-4"><div className="min-w-0 flex-1 space-y-3"><p className="flex flex-wrap items-center gap-2 text-sm text-muted">{KIND[s.kind].label}{!s.reviewed_by && <SampleBadge />}</p>
          <h1 className="title">{s.title}</h1></div><Character look={host} mood={settled ? "focused" : "idle"} size={72} /></div>
        {why && !locked && <p className="badge s-due">Back because of: {why}</p>}<p className="text-lg">{s.payload.prompt}</p></div>
      <div className={ok === false ? "shake" : ""}><Drill s={s} value={answer} locked={locked} onChange={change} /></div></section>
    <div aria-live="polite" className={`dock ${!locked ? "bg-surface" : ok ? "s-ok" : "s-miss"}`}><div className="mx-auto max-w-2xl p-4 md:max-w-none md:p-5">
      {locked ? <div className="motion-reveal flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-3"><div className={ok ? "pulse size-16" : "size-16"}><Character look={host} mood={won.recovered || won.milestone ? "proud" : ok ? "celebrating" : "encouraging"} size={64} /></div>
          <div className="min-w-0"><p className="flex items-center gap-1.5 font-display text-xl font-bold leading-tight"><Icon name={ok ? "mastered" : "missed"} className="size-5" />{ok ? "Correct" : "Not quite"}</p>
            <p>{won.recovered ? `Weak spot cleared: ${tagLabel(tag)}.` : ok ? (progress ? `You'll see this again ${returnsIn(progress)}.` : "") : `Added to your refresher: ${tagLabel(tag)}.`}</p></div></div>
          <button ref={next} className="btn btn-primary action" onClick={() => onNext({ s, ok: !!ok, progress, ...won })}>{last ? "Finish" : "Continue"}</button></div>
        : <div className="space-y-3 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4 md:space-y-0"><p className="text-center md:text-left">{answer.length ? <><b>How sure are you?</b> This locks in your answer.</> : KIND[s.kind].hint}</p>
          <div className="grid grid-cols-3 gap-2">{SURE.map(([label, n, k]) => <button key={n} data-k={k} disabled={!answer.length} className="btn px-1 md:px-4" onClick={() => void lock(n)}>{keys && <span aria-hidden className="key uppercase">{k}</span>}{label}</button>)}</div></div>}
    </div></div>
    {!locked && <p className="hidden items-center gap-3 pt-3 text-sm text-muted md:flex">{keys ? "Keyboard: number keys choose, G, F or C locks in, Esc closes." : "Keyboard shortcuts are off."}<button className="link text-sm" onClick={() => setKeys(!keys)}>{keys ? "Turn off" : "Turn on"}</button></p>}
    {locked && <div className="motion-reveal space-y-5 px-4 pt-6 md:px-0">
      <section className="space-y-2" aria-labelledby="why"><h2 id="why" className="heading">Why</h2><p className="max-w-prose">{s.payload.explanation}</p><Sources refs={s.payload.refs} /></section>
      {saveErr && <p role="alert" className="text-miss">{saveErr}</p>}
      <details className="card p-4"><summary className="min-h-11 cursor-pointer content-center font-bold">Rate this incident (optional)</summary><div className="mt-3 space-y-4">
        <Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} />
        <Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} />
        <label className="block font-bold">Anything wrong or confusing?<textarea maxLength={1000} className="field mt-1 min-h-20 font-normal" onBlur={e => { const c = e.target.value.trim(); if (c !== (event?.comment ?? "")) rate({ comment: c || null }); }} /></label></div></details></div>}
  </div>;
}
