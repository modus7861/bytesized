import { useEffect, useRef, useState } from "react";
import { idOf, keyOf, recallAfter, touch } from "../../shared/campaign";
import { entryResults } from "../../shared/compose";
import { topicOf, whyOthers } from "../../shared/feedback";
import { milestone } from "../../shared/feats";
import { cleanAnswer, isCorrect, isReady, type Answer } from "../../shared/grade";
import { newProgress, returnsIn, review, stageOf, updateMisconception, WEAK, weight, type Progress } from "../../shared/srs";
import type { AttemptEvent, ScenarioRow } from "../../shared/types";
import { KIND } from "../data/tracks";
import { clearCheckpoint, getCheckpoint, getEvents, getMisc, getProgressFor, saveCheckpoint, saveEvent, saveMisc, saveProgress } from "../lib/bytesizedDb";
import { play } from "../lib/sound";
import { change as changeTrack, useStudy } from "../lib/study";
import Character, { HOSTS, type Mood } from "./Character";
import Drill from "./Drills";
import Icon from "./Icon";
import { DraftBadge, Sources } from "./Status";
import Term from "./Term";

export type Result = { ok: boolean; missed: string[] };
const SURE = [["Guessing", 1, "g"], ["Fairly sure", 3, "f"], ["Certain", 5, "c"]] as const;
const CHEER = ["Clean read.", "That's the one.", "Sharp.", "Exactly right.", "Nice and calm."]; const SOFT = ["Good one to miss now, not on exam day.", "Close. Here is the difference.", "Everyone trips here once."];

/** Single-key shortcuts can clash with speech control, so they can be switched off. */
const shortcutsOn = () => { try { return localStorage.getItem("bs:keys") !== "off"; } catch { return true; } };

function Scale({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) {
  return <div role="group" aria-label={label}><p className="font-bold">{label}</p>
    <div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={value === n} aria-label={`${n} of 5`} onClick={() => onPick(n)} className={`btn size-12 px-0 ${value === n ? "on" : ""}`}>{n}</button>)}</div>
    <p className="mt-1 flex max-w-[17rem] justify-between text-sm text-muted"><span>{low}</span><span>{high}</span></p></div>;
}

/** One question: answer, lock in by saying how sure you are, then see it marked in place with the reasoning. */
export default function Player({ s, mode, streak, last, onNext, onClose }: { s: ScenarioRow; mode: string; streak: number; last: boolean; onNext: (r: Result) => void; onClose: () => void }) {
  const { terms, label, lib } = useStudy(); const written = !s.id.startsWith("gen-"); const tag = s.payload.misconception_tag;
  const [answer, setAnswer] = useState<Answer | null>(written ? null : []); const [ok, setOk] = useState<boolean | null>(null); const [missed, setMissed] = useState<string[]>([]);
  const [event, setEvent] = useState<AttemptEvent | null>(null); const [progress, setProgress] = useState<Progress | null>(null); const [saveErr, setSaveErr] = useState(""); const [won, setWon] = useState<{ recovered: boolean; milestone: number | null }>({ recovered: false, milestone: null });
  const started = useRef(Date.now()); const taps = useRef(0); const next = useRef<HTMLButtonElement>(null); const [line] = useState(() => Math.floor(Math.random() * 15));
  useEffect(() => { if (!written) return; let on = true; getCheckpoint(s.id).then(c => c?.state, () => []).then(v => { if (on) { started.current = Date.now(); setAnswer(cleanAnswer(s, v)); } }); return () => { on = false; }; }, [s, written]);
  useEffect(() => { if (ok === null) return; const desk = matchMedia("(min-width: 768px)").matches; if (!desk) window.scrollTo({ top: 0 }); next.current?.focus({ preventScroll: !desk }); }, [ok]);

  const guide = HOSTS[s.cert_code]; const [settled, setSettled] = useState(false); const box = useRef<HTMLElement>(null); const [keys, storeKeys] = useState(shortcutsOn); const close = useRef(onClose); close.current = onClose;
  const setKeys = (v: boolean) => { storeKeys(v); try { localStorage.setItem("bs:keys", v ? "on" : "off"); } catch { /* storage blocked */ } };
  useEffect(() => { const t = setTimeout(() => setSettled(true), 900); return () => clearTimeout(t); }, []); // the guide looks up, then gets to work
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

  const change = (a: Answer) => { if (s.kind !== "fill" || !taps.current) play("tap"); taps.current++; setAnswer(a); if (written) saveCheckpoint(s.id, a).catch(() => {}); };
  const ready = !!answer && isReady(s, answer);
  const lock = async (confidence: number) => {
    if (ok !== null || !answer || !ready) return;
    const good = isCorrect(s, answer); const end = Date.now(); setOk(good); navigator.vibrate?.(good ? 12 : [10, 40, 10]); play("lock"); if (!good) play("miss");
    const said = entryResults(s, answer); if (written && terms.has(tag)) said.push([keyOf(tag, "situation"), good]); // a written question is a situation too, so it moves the term it trains
    setMissed([...new Set(said.filter(([, r]) => !r).map(([k]) => idOf(k)))]);
    changeTrack(s.cert_code, t => { const recall = { ...t.recall }; for (const [id, r] of said) recall[id] = recallAfter(recall[id], r, end); return { ...touch(t, end), recall }; });
    const e: AttemptEvent = { id: crypto.randomUUID(), cert_code: s.cert_code, slug: s.slug, kind: s.kind, misconception_tag: tag, mode, correct: good, confidence,
      duration_ms: end - started.current, interactions: taps.current, was_offline: !navigator.onLine, started_at: new Date(started.current).toISOString(), finished_at: new Date(end).toISOString(), app_version: __APP_VERSION__ };
    setEvent(e); let cue: "correct" | "mastered" | "milestone" = "correct";
    try {
      const reached = milestone(await getEvents(), e); let recovered = false;
      if (written) {
        await clearCheckpoint(s.id); const p = review((await getProgressFor(s.id)) ?? newProgress(s.id), good, confidence); await saveProgress(p); setProgress(p);
        const was = (await getMisc()).find(x => x.cert_code === s.cert_code && x.misconception_tag === tag); const m = updateMisconception(was, s.cert_code, tag, good, confidence); if (m) await saveMisc(m);
        recovered = good && !!was && !!m && weight(was) >= WEAK && weight(m) < WEAK; if (recovered || stageOf(p) === "mastered") cue = "mastered";
      }
      if (reached) cue = "milestone"; setWon({ recovered, milestone: reached }); await saveEvent(e);
    } catch { setSaveErr("This device is blocking storage, so this result was not saved."); }
    if (good) play(cue, streak);
  };
  const rate = (p: Partial<AttemptEvent>) => { if (!event) return; const e = { ...event, ...p }; setEvent(e); saveEvent(e).catch(() => {}); };
  if (!answer) return null;
  const locked = ok !== null; const mood: Mood = !locked ? (!settled ? "curious" : s.kind === "truth" ? "skeptical" : "focused") : won.milestone || won.recovered ? "proud" : ok ? "hyped" : "encouraging";
  const after = won.milestone ? `${won.milestone} days of practice. That is a habit.` : won.recovered ? `Weak spot cleared: ${label(tag)}.` : ok ? (streak >= 2 ? `${streak + 1} in a row. ` : "") + CHEER[line % CHEER.length] : SOFT[line % SOFT.length];

  const topic = topicOf(lib, s); const again = missed.flatMap(id => terms.get(id)?.term ?? []); const others = locked ? whyOthers(lib, s, answer) : []; const inPlace = (s.kind === "log" || s.kind === "policy" || s.kind === "map") && !!s.payload.why; const shown = (s.payload.entries ?? [tag]).flatMap(id => terms.get(id) ?? []);

  return <div className="keys flex-1 pb-56 md:mx-auto md:w-full md:max-w-3xl md:px-10 md:pb-16">
    <section ref={box} className="motion-step space-y-5 px-4 py-6 md:px-0 md:pt-10">
      <div className="space-y-3"><div className="flex items-start gap-4"><div className="min-w-0 flex-1 space-y-2"><p className="flex flex-wrap items-center gap-2 text-sm text-muted"><Icon name={KIND[s.kind].icon} className="size-5 text-primary" />{KIND[s.kind].label}{!s.reviewed_by && <DraftBadge />}</p>
          <h1 className="title !text-3xl md:!text-4xl">{s.title}</h1></div><Character look={guide.look} mood={mood} size={72} /></div>
        <p className="text-lg">{s.payload.prompt}</p></div>
      <div className={ok === false ? "shake" : ""}><Drill s={s} value={answer} locked={locked} onChange={change} /></div></section>
    <div aria-live="polite" className={`dock ${!locked ? "bg-surface" : ok ? "s-ok" : "s-miss"}`}><div className="mx-auto max-w-2xl p-4 md:max-w-none md:p-5">
      {locked ? <div className="motion-reveal flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-3"><div className={ok ? "pulse size-16" : "size-16"}><Character look={guide.look} mood={mood} size={64} /></div>
          <div className="min-w-0"><p className="flex items-center gap-1.5 font-display text-xl font-bold leading-tight"><Icon name={ok ? "mastered" : "missed"} className="size-5" />{ok ? "Correct" : "Not quite"}</p><p>{after}</p></div></div>
          <button ref={next} className="btn btn-primary action" onClick={() => onNext({ ok: !!ok, missed })}>{last ? "Finish" : "Continue"}</button></div>
        : <div className="space-y-3 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4 md:space-y-0"><p className="text-center md:text-left">{ready ? <><b>How sure are you?</b> This locks in your answer.</> : KIND[s.kind].hint}</p>
          <div className="grid grid-cols-3 gap-2">{SURE.map(([text, n, k]) => <button key={n} data-k={k} data-lock={n === 1 || undefined} disabled={!ready} className="btn px-1 md:px-4" onClick={() => void lock(n)}>{keys && <span aria-hidden className="key uppercase">{k}</span>}{text}</button>)}</div></div>}
    </div></div>
    {!locked && <p className="hidden items-center gap-3 pt-3 text-sm text-muted md:flex">{keys ? "Keyboard: number keys choose, G, F or C locks in, Esc closes." : "Keyboard shortcuts are off."}<button className="link text-sm" onClick={() => setKeys(!keys)}>{keys ? "Turn off" : "Turn on"}</button></p>}
    {locked && <div className="motion-reveal space-y-5 px-4 pt-6 md:px-0">
      <section className="space-y-2" aria-labelledby="why"><h2 id="why" className="heading">Why the right answer holds</h2>{s.kind === "match" || (s.kind === "policy" && s.payload.entries) ? <p>{ok ? "Every pair and pick lines up." : "The marks above show what belongs where."} Open a term below for the full entry.</p> : <p className="max-w-prose">{s.payload.explanation}</p>}<Sources refs={s.payload.refs} /></section>
      {(inPlace || !!others.length) && <section className="space-y-2" aria-labelledby="not"><h2 id="not" className="heading">{s.kind === "match" || s.kind === "sequence" || s.kind === "fill" ? "Where it went wrong" : "Why the others fail"}</h2>{inPlace ? <p>{s.kind === "log" ? "Each line above says what it shows." : "Each choice above says what it really is."}</p> : <ul className="space-y-2">{others.map((x, i) => <li key={i} className="card px-4 py-3"><b className={`break-words ${s.kind === "command" ? "font-mono" : ""}`}>{x.label}</b><p className="text-sm text-muted">{x.text}</p></li>)}</ul>}</section>}
      <section className="space-y-2" aria-labelledby="topic"><h2 id="topic" className="heading">{ok ? "What this trains" : "What to refresh"}</h2>
        <p>{ok ? <><b>{topic.name}</b>. Right answers push it further out.</> : <><b>{again.length ? again.join(", ") : topic.name}</b> {again.length > 1 ? "are" : "is"} lined up for your 2-minute refresher.</>}{progress && ` This question comes back ${returnsIn(progress)}.`}</p>
        {topic.lesson && <details className="card group"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden"><Icon name="cards" className="size-5 text-primary" /><span className="flex-1">Quick recap: {topic.lesson.title}</span><Icon name="next" className="size-5 text-muted transition-transform group-open:rotate-90" /></summary><div className="space-y-2 px-4 pb-4"><p>{topic.lesson.model}</p><ul className="ml-5 list-disc space-y-1">{topic.lesson.points?.map(p => <li key={p}>{p}</li>)}</ul></div></details>}
        {!!topic.sources.length && <p className="text-sm text-muted">Based on: {topic.sources.join("; ")}.</p>}</section>
      {!!shown.length && <section aria-label="From the almanac" className="space-y-2">{shown.map(e => <details key={e.id} className="card group"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden"><Icon name="book" className="size-5 text-primary" /><span className="flex-1">{e.term}</span>{missed.includes(e.id) && <span className="badge s-due">Revisit</span>}<Icon name="next" className="size-5 text-muted transition-transform group-open:rotate-90" /></summary><div className="px-4 pb-4"><Term e={e} /></div></details>)}</section>}
      {saveErr && <p role="alert" className="text-miss">{saveErr}</p>}
      <details className="card p-4"><summary className="min-h-11 cursor-pointer content-center font-bold">Rate this question (optional)</summary><div className="mt-3 space-y-4">
        <Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} />
        <Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} />
        <label className="block font-bold">Anything wrong or confusing?<textarea maxLength={1000} className="field mt-1 min-h-20 font-normal" onBlur={e => { const c = e.target.value.trim(); if (c !== (event?.comment ?? "")) rate({ comment: c || null }); }} /></label></div></details></div>}
  </div>;
}
