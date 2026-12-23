import { useEffect, useRef, useState } from "react";
import { CommandDrill, LogDrill, PolicyDrill } from "./Drills";
import { newProgress, review, updateMisconception } from "../../shared/srs";
import type { AttemptEvent, ScenarioRow } from "../../shared/types";
import { clearCheckpoint, getCheckpoint, getMisc, getProgressFor, saveCheckpoint, saveEvent, saveMisc, saveProgress } from "../lib/bytesizedDb";

const SURE = ["Guessing", "Unsure", "Fairly sure", "Sure", "Certain"];
function Answer({ s }: { s: ScenarioRow }) {
  const mono = "font-mono text-sm card p-2 overflow-x-auto whitespace-pre";
  if (s.kind === "log") return <pre className={mono}>{s.payload.answers.map(i => s.payload.lines[i]).join("\n")}</pre>;
  if (s.kind === "command") return <pre className={mono}>{s.payload.answer.join(" ")}</pre>;
  return <p className="card p-2">{s.payload.options[s.payload.answer]}</p>;
}
function Scale({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) {
  return <div role="group" aria-label={label}><p className="font-bold text-sm">{label}</p>
    <div className="flex gap-1 mt-1">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={value === n} aria-label={`${n} of 5`} onClick={() => onPick(n)} className={`btn size-11 px-0 ${value === n ? "on" : ""}`}>{n}</button>)}</div>
    <p className="text-xs flex justify-between max-w-[15rem]"><span>{low}</span><span>{high}</span></p></div>;
}

/** Plays one scenario: resumes from its checkpoint, then records the review schedule, misconception and attempt. */
export default function Player({ s, mode, onNext }: { s: ScenarioRow; mode: string; onNext: () => void }) {
  const [res, setRes] = useState<boolean | null>(null); const [conf, setConf] = useState(3); const [init, setInit] = useState<{ state: unknown } | null>(null);
  const [event, setEvent] = useState<AttemptEvent | null>(null); const [saveErr, setSaveErr] = useState("");
  const started = useRef(Date.now()); const taps = useRef(0);
  useEffect(() => { let on = true; getCheckpoint(s.id).then(c => c?.state, () => []).then(state => { if (on) { started.current = Date.now(); setInit({ state }); } }); return () => { on = false; }; }, [s.id]);

  const done = async (ok: boolean) => {
    if (res !== null) return;
    setRes(ok); const end = Date.now(); const tag = s.payload.misconception_tag;
    const e: AttemptEvent = { id: crypto.randomUUID(), cert_code: s.cert_code, slug: s.slug, kind: s.kind, misconception_tag: tag, mode, correct: ok, confidence: conf,
      duration_ms: end - started.current, interactions: taps.current, was_offline: !navigator.onLine, started_at: new Date(started.current).toISOString(), finished_at: new Date(end).toISOString(), app_version: __APP_VERSION__ };
    setEvent(e);
    try {
      await clearCheckpoint(s.id);
      await saveProgress(review((await getProgressFor(s.id)) ?? newProgress(s.id), ok, conf));
      const m = updateMisconception((await getMisc()).find(x => x.cert_code === s.cert_code && x.misconception_tag === tag), s.cert_code, tag, ok, conf);
      if (m) await saveMisc(m);
      await saveEvent(e);
    } catch { setSaveErr("This device is blocking storage, so this result was not saved."); }
  };
  const rate = (p: Partial<AttemptEvent>) => { if (!event) return; const e = { ...event, ...p }; setEvent(e); saveEvent(e).catch(() => {}); };
  const change = (state: number[]) => { taps.current++; saveCheckpoint(s.id, state).catch(() => {}); };
  if (!init) return null;
  const common = { onDone: done, initial: init.state, onChange: change };
  return <section className="max-w-xl mx-auto p-4"><h1 className="title mb-2">{s.title}</h1>
    {!s.reviewed_by && <p className="text-sm text-muted mb-3">Sample, not yet reviewed by an expert</p>}
    {res === null ? <>
      <div className="mb-4"><label htmlFor="sure" className="font-bold text-sm">How sure are you? <span className="font-normal">{SURE[conf - 1]}</span></label>
        <input id="sure" type="range" min={1} max={5} value={conf} aria-valuetext={SURE[conf - 1]} onChange={e => setConf(+e.target.value)} className="block w-full min-h-11 accent-ink" /></div>
      {s.kind === "log" && <LogDrill p={s.payload} {...common} />}
      {s.kind === "command" && <CommandDrill p={s.payload} {...common} />}
      {s.kind === "policy" && <PolicyDrill p={s.payload} {...common} />}</>
    : <div className="space-y-4">
        <div role="status" className="space-y-2"><p className={`font-bold notice p-3 ${res ? "notice-ok" : "notice-bad"}`}>{res ? "Correct." : "Not quite. This one comes back in your refresher."}</p>
          {!res && <><p className="font-bold text-sm">Answer</p><Answer s={s} /></>}
          <p>{s.payload.explanation}</p>
          {!!s.payload.refs?.length && <p className="text-sm">Sources: {s.payload.refs.join(", ")}</p>}
          {saveErr && <p className="text-[rgb(var(--bad))]">{saveErr}</p>}</div>
        <button autoFocus className={"btn btn-primary w-full sm:w-auto"} onClick={onNext}>Next</button>
        <details className="card p-3"><summary className="font-bold py-2 cursor-pointer">Rate this incident (optional)</summary><div className="space-y-3 mt-2">
          <Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} />
          <Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} />
          <label className="block font-bold text-sm">Anything wrong or confusing?<textarea maxLength={1000} className="field mt-1 font-normal" onBlur={e => { const c = e.target.value.trim(); if (c !== (event?.comment ?? "")) rate({ comment: c || null }); }} /></label>
        </div></details></div>}
  </section>;
}
