import { useEffect, useRef, useState } from "react";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { SURE, useQuestion } from "@bytesized/shared/app/question";
import { KIND } from "@bytesized/shared/copy/tracks";
import type { Cur, Result } from "@bytesized/shared/draft";
import type { ScenarioRow } from "@bytesized/shared/types";
import { play } from "../lib/sound";
import Character, { HOSTS } from "./Character";
import Drill, { DrillMemory } from "./Drills";
import Icon from "./Icon";
import { DraftBadge, TrackBadge, Sources } from "./Status";
import Term from "./Term";

/** Single-key shortcuts can clash with speech control, so they can be switched off. */
const shortcutsOn = () => { try { return localStorage.getItem("bs:keys") !== "off"; } catch { return true; } };

function Scale({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) {
  return <div role="group" aria-label={label}><p className="font-bold">{label}</p>
    <div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map(n => <button key={n} aria-pressed={value === n} aria-label={`${n} of 5`} onClick={() => onPick(n)} className={`btn size-12 px-0 ${value === n ? "on" : ""}`}>{n}</button>)}</div>
    <p className="mt-1 flex max-w-[17rem] justify-between text-sm text-muted"><span>{low}</span><span>{high}</span></p></div>;
}

/** One question: answer, lock in by saying how sure you are, then see it marked in place with the reasoning. `cur` is where the learner left it, and `onCur` hears about every change. */
export default function Player({ s, seed, mode, streak, last, cur, onCur, onNext, onClose }: { s: ScenarioRow; seed: string; mode: string; streak: number; last: boolean; cur: Cur | null; onCur: (c: Cur, soon?: boolean) => void; onNext: (r: Result) => void; onClose: () => void }) {
  const { answer, ok, locked, ready, missed, lock, event, saveErr, memory, mood, after, topic, again, others, inPlace, shown, change, lockIn, forward, rate } = useQuestion({ s, seed, mode, streak, cur, onCur, onNext, play }); const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (ok === null) return; const desk = matchMedia("(min-width: 768px)").matches; if (!desk) window.scrollTo({ top: 0 }); next.current?.focus({ preventScroll: !desk }); }, [ok]);

  const guide = HOSTS[s.cert_code]; const mine = useAvatar(); const box = useRef<HTMLElement>(null); const [keys, storeKeys] = useState(shortcutsOn); const close = useRef(onClose); close.current = onClose;
  const setKeys = (v: boolean) => { storeKeys(v); try { localStorage.setItem("bs:keys", v ? "on" : "off"); } catch { /* storage blocked */ } };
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

  if (!answer) return null;
  return <div className="keys flex-1 pb-56 md:mx-auto md:w-full md:max-w-3xl md:px-10 md:pb-16">
    <section ref={box} className="motion-step space-y-5 px-4 py-6 md:px-0 md:pt-10">
      <div className="space-y-3"><div className="flex items-start gap-4"><div className="min-w-0 flex-1 space-y-2"><p className="flex flex-wrap items-center gap-2 text-sm text-muted"><Icon name={KIND[s.kind].icon} className="size-5 text-primary" />{KIND[s.kind].label}{!s.reviewed_by && <DraftBadge />}<TrackBadge cert={s.cert_code} /></p>
          <h1 className="title !text-3xl md:!text-4xl">{s.title}</h1></div><Character look={guide.look} mood={mood} size={72} /></div>
        <p className="text-lg">{s.payload.prompt}</p></div>
      <div className={ok === false ? "shake" : ""}><DrillMemory.Provider value={memory}><Drill s={s} value={answer} locked={locked} onChange={change} /></DrillMemory.Provider></div></section>
    <div aria-live="polite" className={`dock ${!locked ? "bg-surface" : ok ? "s-ok" : "s-miss"}`}><div className="mx-auto max-w-2xl p-4 md:max-w-none md:p-5">
      {locked ? <div className="motion-reveal flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-3"><div className={ok ? "pulse size-16" : "size-16"}><Character look={mine} mood={mood} act={ok ? "cheer" : undefined} size={64} /></div>
          <div className="min-w-0"><p className="flex items-center gap-1.5 font-display text-xl font-bold leading-tight"><Icon name={ok ? "mastered" : "missed"} className="size-5" />{ok ? "Correct" : "Not quite"}</p><p>{after}</p></div></div>
          <button ref={next} className="btn btn-primary action" onClick={forward}>{last ? "Finish" : "Continue"}</button></div>
        : <div className="space-y-3 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4 md:space-y-0"><p className="text-center md:text-left">{ready ? <><b>How sure are you?</b> This locks in your answer.</> : KIND[s.kind].hint}</p>
          <div className="grid grid-cols-3 gap-2">{SURE.map(([text, n, k]) => <button key={n} data-k={k} data-lock={n === 1 || undefined} disabled={!ready} className="btn px-1 md:px-4" onClick={() => lockIn(n)}>{keys && <span aria-hidden className="key uppercase">{k}</span>}{text}</button>)}</div></div>}
    </div></div>
    {!locked && <p className="hidden items-center gap-3 pt-3 text-sm text-muted md:flex">{keys ? "Keyboard: number keys choose, G, F or C locks in, Esc closes." : "Keyboard shortcuts are off."}<button className="link text-sm" onClick={() => setKeys(!keys)}>{keys ? "Turn off" : "Turn on"}</button></p>}
    {locked && <div className="motion-reveal space-y-5 px-4 pt-6 md:px-0">
      <section className="space-y-2" aria-labelledby="why"><h2 id="why" className="heading">Why the right answer holds</h2>{s.kind === "match" || (s.kind === "policy" && s.payload.entries) ? <p>{ok ? "Every pair and pick lines up." : "The marks above show what belongs where."} Open a term below for the full entry.</p> : <p className="max-w-prose">{s.payload.explanation}</p>}<Sources refs={s.payload.refs} /></section>
      {(inPlace || !!others.length) && <section className="space-y-2" aria-labelledby="not"><h2 id="not" className="heading">{s.kind === "match" || s.kind === "sequence" || s.kind === "fill" ? "Where it went wrong" : "Why the others fail"}</h2>{inPlace ? <p>{s.kind === "log" ? "Each line above says what it shows." : "Each choice above says what it really is."}</p> : <ul className="space-y-2">{others.map((x, i) => <li key={i} className="card px-4 py-3"><b className={`break-words ${s.kind === "command" ? "font-mono" : ""}`}>{x.label}</b><p className="text-sm text-muted">{x.text}</p></li>)}</ul>}</section>}
      <section className="space-y-2" aria-labelledby="topic"><h2 id="topic" className="heading">{ok ? "What this trains" : "What to refresh"}</h2>
        <p>{ok ? <><b>{topic.name}</b>. Right answers push it further out.</> : <><b>{again.length ? again.join(", ") : topic.name}</b> {again.length > 1 ? "are" : "is"} lined up for your 2-minute refresher.</>}{lock?.returns && ` This question comes back ${lock.returns}.`}</p>
        {topic.lesson && <details className="card group"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden"><Icon name="cards" className="size-5 text-primary" /><span className="flex-1">Quick recap: {topic.lesson.title}</span><Icon name="next" className="size-5 text-muted transition-transform group-open:rotate-90" /></summary><div className="space-y-2 px-4 pb-4"><p>{topic.lesson.model}</p><ul className="ml-5 list-disc space-y-1">{topic.lesson.points?.map(p => <li key={p}>{p}</li>)}</ul></div></details>}
        {!!topic.sources.length && <p className="text-sm text-muted">Based on: {topic.sources.join("; ")}.</p>}</section>
      {!!shown.length && <section aria-label="From the Almanac" className="space-y-2">{shown.map(e => <details key={e.id} className="card group"><summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden"><Icon name="book" className="size-5 text-primary" /><span className="flex-1">{e.term}</span>{missed.includes(e.id) && <span className="badge s-due">Revisit</span>}<Icon name="next" className="size-5 text-muted transition-transform group-open:rotate-90" /></summary><div className="px-4 pb-4"><Term e={e} /></div></details>)}</section>}
      {saveErr && <p role="alert" className="text-miss">{saveErr}</p>}
      <details className="card p-4"><summary className="min-h-11 cursor-pointer content-center font-bold">Rate this question (optional)</summary><div className="mt-3 space-y-4">
        <Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} />
        <Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} />
        <label className="block font-bold">Anything wrong or confusing?<textarea maxLength={1000} className="field mt-1 min-h-20 font-normal" defaultValue={event?.comment ?? ""} onChange={e => rate({ comment: e.target.value.trim() || null })} /></label></div></details></div>}
  </div>;
}
