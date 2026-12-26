import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { health, isOpen, keyOf, LEG, newTrack, strength } from "@bytesized/shared/campaign";
import { runKey, whereAt } from "@bytesized/shared/draft";
import { lessonAt, levelEntries } from "@bytesized/shared/compose";
import { sourceLabel, type Lesson as LessonT } from "@bytesized/shared/study";
import { label } from "@bytesized/shared/text";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "../components/Buddy";
import { HOSTS } from "../components/Character";
import Icon from "../components/Icon";
import { LessonSkeleton } from "../components/Skeleton";
import { DraftBadge, TrackBadge, StrengthBadge } from "../components/Status";
import Term from "../components/Term";
import { touring, useShownPath } from "@bytesized/shared/app/tour";
import { play } from "../lib/sound";
import { onLeave, saveView, useRuns, viewOf } from "@bytesized/shared/app/drafts";
import { useStudy } from "@bytesized/shared/app/study";

/** One page per level: the idea, how it flows, the trap, a worked example, the terms, then straight into practice. */
export default function Lesson() { const path = useShownPath(); const { n } = useParams(); return path ? <Page key={`${path}${n}`} cert={path} n={Number(n)} /> : <Navigate to="/paths" replace />; }

/** The steps light up in turn. Tapping one holds it. */
function Flow({ l, at, setAt }: { l: LessonT; at: number | null; setAt: (n: number | null) => void }) {
  return <ol className={`grid gap-2 ${l.ordered ? "" : "sm:grid-cols-2"}`}>{l.flow.map((f, i) => <li key={f} className="relative">{l.ordered && i < l.flow.length - 1 && <span aria-hidden className="absolute left-[2.2rem] top-full z-10 -ml-2 -mt-1 text-primary"><Icon name="down" className="size-4" /></span>}
    <button aria-pressed={at === i} onClick={() => { setAt(at === i ? null : i); play("tap"); }} className={`card press flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left ${at === i ? "on" : ""}`}><span className="flow-dot grid size-9 shrink-0 place-items-center rounded-lg bg-cobalt font-display text-lg font-bold text-on-cobalt" style={{ animationDelay: `${i * 0.45}s` }}>{l.ordered ? i + 1 : <Icon name="match" className="size-5" />}</span><span className="min-w-0 flex-1">{f}</span></button></li>)}</ol>;
}
type Place = { y: number; held: number | null; open: string[] };
/** Keeps the reader's place in a lesson: how far down, which step is held and which terms are open. */
function usePlace(cert: Cert, n: number, ready: boolean) {
  const [p, setP] = useState<Place>({ y: 0, held: null, open: [] }); const now = useRef(p); now.current = p; const y = useRef(0); const live = useRef(false); const id = `lesson.${n}`;
  useEffect(() => { if (!ready || touring()) return; const was = viewOf<Place>(cert, id); if (was.open) setP({ y: was.y ?? 0, held: was.held ?? null, open: was.open }); y.current = was.y ?? 0; const f = requestAnimationFrame(() => { if (was.y) window.scrollTo({ top: was.y, behavior: "instant" }); live.current = true; });
    const save = () => { if (live.current && (y.current > 80 || now.current.open.length || now.current.held !== null || viewOf<Place>(cert, id).open)) saveView(id, cert, { ...now.current, y: y.current }); };
    let t: ReturnType<typeof setTimeout> | undefined; const scroll = () => { if (!live.current) return; y.current = Math.round(window.scrollY); clearTimeout(t); t = setTimeout(save, 400); }; window.addEventListener("scroll", scroll, { passive: true }); const off = onLeave(save);
    return () => { cancelAnimationFrame(f); clearTimeout(t); window.removeEventListener("scroll", scroll); off(); save(); live.current = false; }; }, [cert, id, ready]);
  const set = (x: Partial<Place>) => { const next = { ...now.current, ...x }; now.current = next; setP(next); if (live.current) saveView(id, cert, { ...next, y: y.current }); };
  return { held: p.held, open: p.open, setHeld: (held: number | null) => set({ held }), toggle: (e: string, on: boolean) => { if (now.current.open.includes(e) !== on) set({ open: on ? [...now.current.open, e] : now.current.open.filter(x => x !== e) }); } };
}
function Page({ cert, n }: { cert: Cert; n: number }) {
  const st = useStudy(cert); const { held, open: shown, setHeld, toggle } = usePlace(cert, n, st.ready); const run = useRuns(cert).find(d => d.key === runKey(cert, n % LEG ? "level" : "checkpoint", n)); const k = st.campaigns[cert]; const l = k.levels[n - 1]; const t = st.tracks[cert] ?? newTrack(); const guide = HOSTS[cert];
  if (!st.ready) return <main className="page"><LessonSkeleton /></main>; if (!l) return <Navigate to="/map" replace />;
  const blocked = health(t).state === "exam" && n > t.cleared; const open = isOpen(t, n) && !blocked; const start = (label: string) => <div className="dock bg-surface md:!border-0 md:!bg-transparent"><div data-tour="practice" className="p-4 md:w-fit md:p-0">{open ? <Link className="btn btn-primary action" to={`/play?mode=level&n=${n}`} onClick={() => play("ready")}><Icon name="bolt" className="size-5" />{run ? `Resume at question ${whereAt(run)} of ${run.questions.length}` : label}</Link> : <Link className="btn action" to={blocked ? "/play?mode=retention" : `/lesson/${t.cleared + 1}`}>{blocked ? "Take the Retention Exam first" : `Locked. Go to level ${t.cleared + 1}`}</Link>}</div></div>;
  const back = <Link className="link" to="/map"><Icon name="map" className="size-5" />Map</Link>;
  if (l.checkpoint) { const covered = k.levels.filter(x => !x.checkpoint && x.n < n && x.n > n - LEG); const skip = n > t.cleared + 1 && n > t.cleared; return <main className="page max-md:pb-48"><div>{back}<h1 className="title mt-2">{l.title}</h1></div>
    <div className="flex items-end gap-3"><Buddy look={guide.look} mood="skeptical" size={112} name={guide.name} /><p className="bubble">{skip ? "Confident? Good. Prove it and skip the walk." : "Everything from this stretch, mixed together. Take your time."}</p></div>
    <section className="card stagger space-y-3 p-5"><h2 className="heading">What it covers</h2>{covered.map(x => <p key={x.n} className="flex items-start gap-3"><Icon name={x.n <= t.cleared ? "mastered" : "new"} className={`size-5 ${x.n <= t.cleared ? "text-ok" : "text-muted"}`} /><span className="flex-1">Level {x.n}: {x.title}{x.parts > 1 ? `, part ${x.part}` : ""}<span className="block text-sm text-muted">{n > LEG ? "2 questions" : "2 or 3 questions"}, on ideas like {levelEntries(st.lib, x).slice(0, 3).map(e => e.term).join(", ")}</span></span></p>)}{n > LEG && <p className="text-sm text-muted">Plus two questions from the stretch before.</p>}</section>
    <section className="card space-y-2 p-5"><h2 className="heading">In one line each</h2><ul className="ml-5 list-disc space-y-1">{[...new Set(covered.map(x => x.ref))].flatMap(r => lessonAt(st.lib, r) ?? []).map(x => <li key={x.id}><b>{x.title}.</b> {x.model}</li>)}</ul></section>
    <section className="card space-y-2 p-5"><h2 className="heading">The deal</h2><ul className="ml-5 list-disc space-y-1"><li>10 questions across all eight formats. 7 right is a pass.</li>{skip && <li>Pass and levels {t.cleared + 1} to {n - 1} are credited. You can replay any of them later.</li>}<li>If you miss, nothing is lost. Try again whenever you like, with a new mix.</li></ul></section>{start("Start the Checkpoint")}</main>; }
  const lesson = lessonAt(st.lib, l.ref); const terms = levelEntries(st.lib, l); const o = st.outlines[cert].domains.flatMap(d => d.objectives).find(x => x.id === l.objective)!; const points = lesson?.points ?? []; const from = (l.part - 1) * 3; const takeaways = l.parts === 1 || points.length <= 3 ? points : [0, 1, 2].map(i => points[(from + i) % points.length]); const traps = terms.slice(0, 3); // each part leads with other takeaways and its own traps
  const checked = lesson && st.lib.reviewed.has(lesson.id);
  return <main className="page wide max-md:pb-48"><div>{back}<p className="mt-2 text-sm text-muted">Level {n}. Objective {l.objective}{l.parts > 1 ? `, part ${l.part} of ${l.parts}` : ""}</p><h1 className="title mt-1">{lesson?.title ?? l.title}</h1><p className="mt-3 flex flex-wrap gap-2">{!checked && <DraftBadge />}<TrackBadge cert={cert} src={lesson?.src} /></p></div>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"><div className="stagger space-y-8">
      {lesson ? <><section data-tour="model" className="space-y-3"><h2 className="heading">The mental model</h2><div className="flex items-end gap-3"><Buddy look={guide.look} size={96} name={guide.name} /><p className="bubble text-lg">{lesson.model}</p></div></section>
        <section className="space-y-3"><h2 className="heading">{lesson.ordered ? "How it flows" : "The moving parts"}</h2><Flow l={lesson} at={held} setAt={setHeld} /></section>
        <section className="card space-y-2 border-l-4 border-l-coral p-5"><h2 className="heading flex items-center gap-2"><Icon name="flag" className="text-miss" />Common traps</h2><p>{lesson.trap}</p><ul className="space-y-2 border-t border-line pt-3">{traps.map(e => <li key={e.id}><b>{e.term}.</b> <span className="text-muted">People say: {e.myth}</span> {e.truth}</li>)}</ul></section>
        {!!takeaways.length && <section className="card space-y-2 border-l-4 border-l-cobalt p-5"><h2 className="heading flex items-center gap-2"><Icon name="mastered" className="text-primary" />Takeaways</h2><ul className="ml-5 list-disc space-y-1">{takeaways.map(p => <li key={p}>{p}</li>)}</ul></section>}
        <section className="card space-y-2 border-l-4 border-l-phosphor p-5"><h2 className="heading flex items-center gap-2"><Icon name="bolt" className="text-ok" />Worked example</h2><p>{lesson.example}</p></section></> : <p className="card p-5">This objective has no lesson yet. The terms below are what the questions use.</p>}
      <section className="space-y-3"><h2 className="heading">Definition and situation pairs</h2><p className="max-w-prose text-muted">Recall is saying what a term means. Transfer is spotting it in real life. Both are tracked here, each on its own clock.</p><div className="flex flex-wrap gap-2"><Link className="btn btn-small" to={`/recall?level=${n}`}><Icon name="cards" className="size-4 text-primary" />Drill the definitions</Link><Link className="btn btn-small" to={`/recall?level=${n}&list=situations`}><Icon name="map" className="size-4 text-primary" />Drill the situations</Link></div><ul className="space-y-2">{terms.map(e => <li key={e.id}><details open={shown.includes(e.id)} className="card group" onToggle={ev => { if (ev.currentTarget.open && !shown.includes(e.id)) play("page"); toggle(e.id, ev.currentTarget.open); }}><summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 [&::-webkit-details-marker]:hidden"><b className="min-w-0 flex-1 basis-40">{e.term}</b><span className="flex items-center gap-1 text-sm text-muted">Recall <StrengthBadge k={strength(t.recall[e.id])} /></span><span className="flex items-center gap-1 text-sm text-muted">Transfer <StrengthBadge k={strength(t.recall[keyOf(e.id, "situation")])} /></span><Icon name="next" className="size-5 text-muted transition-transform group-open:rotate-90" /></summary><div className="px-4 pb-4"><Term e={e} nearby={e.near.flatMap(i => st.terms.get(i) ?? [])} /></div></details></li>)}</ul></section></div>
      <aside className="space-y-6 lg:sticky lg:top-6">{start(n <= t.cleared ? "Practice again" : "Start practice")}<section className="card space-y-3 p-5"><h2 className="heading">Exam pointers</h2><p className="text-sm text-muted">Topics to know for {o.id}.</p><ul className="flex flex-wrap gap-2">{o.terms.map(x => <li key={x}><Link className="badge s-info min-h-11 !whitespace-normal" to={`/almanac?q=${encodeURIComponent(x)}`}>{label(x)}</Link></li>)}</ul></section>
        <p className="text-sm text-muted">Practice is 8 questions, one in each format, and 5 right clears the level.</p>{lesson?.src && <p className="text-sm text-muted">Based on: {lesson.src.map(sourceLabel).join("; ")}.</p>}</aside></div></main>;
}
