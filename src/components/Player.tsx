import { useEffect, useRef, useState } from "react";
import { cleanAnswer, isCorrect, type Answer } from "../../shared/grade";
import { newProgress, returnsIn, review, updateMisconception, type Progress } from "../../shared/srs";
import type { AttemptEvent, ScenarioRow } from "../../shared/types";
import { KIND, tagLabel } from "../data/tracks";
import { clearCheckpoint, getCheckpoint, getMisc, getProgressFor, saveCheckpoint, saveEvent, saveMisc, saveProgress } from "../lib/bytesizedDb";
import Drill from "./Drills";
import Icon from "./Icon";
import { SampleBadge, Sources } from "./Status";

export type Result = { s: ScenarioRow; ok: boolean; progress: Progress | null };
const SURE = [["Guessing", 1], ["Fairly sure", 3], ["Certain", 5]] as const;

function Scale({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) {
  return <div role="group" aria-label={label}><p className="font-bold">{label}</p>
    <div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={value === n} aria-label={`${n} of 5`} onClick={() => onPick(n)} className={`btn size-12 px-0 ${value === n ? "on" : ""}`}>{n}</button>)}</div>
    <p className="mt-1 flex max-w-[17rem] justify-between text-sm text-muted"><span>{low}</span><span>{high}</span></p></div>;
}

/** One incident: answer, lock in by saying how sure you are, then see the answer marked in place with the reasoning. */
export default function Player({ s, mode, why, last, onNext }: { s: ScenarioRow; mode: string; why?: string; last: boolean; onNext: (r: Result) => void }) {
  const [answer, setAnswer] = useState<Answer | null>(null); const [ok, setOk] = useState<boolean | null>(null);
  const [event, setEvent] = useState<AttemptEvent | null>(null); const [progress, setProgress] = useState<Progress | null>(null); const [saveErr, setSaveErr] = useState("");
  const started = useRef(Date.now()); const taps = useRef(0); const next = useRef<HTMLButtonElement>(null); const tag = s.payload.misconception_tag;
  useEffect(() => { let on = true; getCheckpoint(s.id).then(c => c?.state, () => []).then(v => { if (on) { started.current = Date.now(); setAnswer(cleanAnswer(s, v)); } }); return () => { on = false; }; }, [s]);
  useEffect(() => { if (ok !== null) { window.scrollTo({ top: 0 }); next.current?.focus({ preventScroll: true }); } }, [ok]);

  const change = (a: Answer) => { taps.current++; setAnswer(a); saveCheckpoint(s.id, a).catch(() => {}); };
  const lock = async (confidence: number) => {
    if (ok !== null || !answer?.length) return;
    const good = isCorrect(s, answer); const end = Date.now(); setOk(good); navigator.vibrate?.(12);
    const e: AttemptEvent = { id: crypto.randomUUID(), cert_code: s.cert_code, slug: s.slug, kind: s.kind, misconception_tag: tag, mode, correct: good, confidence,
      duration_ms: end - started.current, interactions: taps.current, was_offline: !navigator.onLine, started_at: new Date(started.current).toISOString(), finished_at: new Date(end).toISOString(), app_version: __APP_VERSION__ };
    setEvent(e);
    try {
      await clearCheckpoint(s.id);
      const p = review((await getProgressFor(s.id)) ?? newProgress(s.id), good, confidence); await saveProgress(p); setProgress(p);
      const m = updateMisconception((await getMisc()).find(x => x.cert_code === s.cert_code && x.misconception_tag === tag), s.cert_code, tag, good, confidence);
      if (m) await saveMisc(m);
      await saveEvent(e);
    } catch { setSaveErr("This device is blocking storage, so this result was not saved."); }
  };
  const rate = (p: Partial<AttemptEvent>) => { if (!event) return; const e = { ...event, ...p }; setEvent(e); saveEvent(e).catch(() => {}); };
  if (!answer) return null;
  const locked = ok !== null;

  return <>
    <section className="motion-step mx-auto w-full max-w-2xl flex-1 space-y-5 px-4 py-6">
      <div className="space-y-3"><p className="flex flex-wrap items-center gap-2 text-sm text-muted">{KIND[s.kind].label}{!s.reviewed_by && <SampleBadge />}</p>
        <h1 className="title">{s.title}</h1>{why && !locked && <p className="text-sm text-muted">Back because of: {why}</p>}<p className="text-lg">{s.payload.prompt}</p></div>
      <Drill s={s} value={answer} locked={locked} onChange={change} />
      {locked && <div className="motion-reveal space-y-5">
        <section className="space-y-2" aria-labelledby="why"><h2 id="why" className="heading">Why</h2><p>{s.payload.explanation}</p><Sources refs={s.payload.refs} /></section>
        {saveErr && <p role="alert" className="text-miss">{saveErr}</p>}
        <details className="card p-4"><summary className="min-h-11 cursor-pointer content-center font-bold">Rate this incident (optional)</summary><div className="mt-3 space-y-4">
          <Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} />
          <Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} />
          <label className="block font-bold">Anything wrong or confusing?<textarea maxLength={1000} className="field mt-1 min-h-20 font-normal" onBlur={e => { const c = e.target.value.trim(); if (c !== (event?.comment ?? "")) rate({ comment: c || null }); }} /></label></div></details></div>}
    </section>
    <footer aria-live="polite" className={`sticky bottom-0 z-10 border-t border-line pb-[env(safe-area-inset-bottom)] ${!locked ? "bg-surface" : ok ? "s-ok" : "s-miss"}`}><div className="mx-auto max-w-2xl space-y-3 p-4">
      {locked ? <div className="motion-reveal space-y-3"><div className="flex items-start gap-3"><Icon name={ok ? "mastered" : "missed"} className="size-7" />
          <div><p className="font-display text-xl font-bold leading-tight">{ok ? "Correct" : "Not quite"}</p>
            <p>{ok ? (progress ? `You'll see this again ${returnsIn(progress)}.` : "") : `Added to your refresher: ${tagLabel(tag)}.`}</p></div></div>
          <button ref={next} className="btn btn-primary w-full" onClick={() => onNext({ s, ok: !!ok, progress })}>{last ? "Finish" : "Continue"}</button></div>
        : <><p className="text-center">{answer.length ? <><b>How sure are you?</b> This locks in your answer.</> : KIND[s.kind].hint}</p>
          <div className="grid grid-cols-3 gap-2">{SURE.map(([label, n]) => <button key={n} disabled={!answer.length} className="btn px-1" onClick={() => void lock(n)}>{label}</button>)}</div></>}
    </div></footer></>;
}
