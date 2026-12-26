import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { health, isOpen, LEG, newTrack, nextCheckpoint, type Level, type Track } from "../../shared/campaign";
import type { Cert } from "../../shared/types";
import Buddy from "../components/Buddy";
import Character, { HOSTS } from "../components/Character";
import Decay from "../components/Decay";
import Icon, { type IconName } from "../components/Icon";
import { MapSkeleton } from "../components/Skeleton";
import { Arc } from "../components/Status";
import { nameOf } from "../data/tracks";
import { useShownPath } from "../lib/tour";
import { play } from "../lib/sound";
import { useStudy } from "../lib/study";

const W = 320, H = 104, SWAY = [0, 62, 92, 48, 0, -62, -92, -48]; const LANDMARK: IconName[] = ["gate", "bolt", "build", "log", "map", "cards"];
type State = "done" | "skipped" | "next" | "gate" | "locked";
const stateOf = (t: Track, l: Level, blocked: boolean): State => l.n <= t.cleared ? (t.skipped.includes(l.n) ? "skipped" : "done") : blocked || !isOpen(t, l.n) ? "locked" : l.n === t.cleared + 1 ? "next" : "gate";
const WORDS: Record<State, string> = { done: "Cleared", skipped: "Credited", next: "Up next", gate: "Open: skip ahead", locked: "Locked" };
const FILL: Record<State, string> = { done: "bg-phosphor text-on-fill", skipped: "bg-stage text-ok border-phosphor", next: "bg-signal text-on-fill", gate: "bg-amber text-on-fill", locked: "bg-raised text-muted border-line" };

/** The active path as an expedition: domains are regions, objectives are stretches of trail, and every fifth stop is a checkpoint. */
export default function MapPage() { const path = useShownPath(); return path ? <Expedition key={path} cert={path} /> : <Navigate to="/paths" replace />; }

function Expedition({ cert }: { cert: Cert }) {
  const st = useStudy(cert); const k = st.campaigns[cert]; const t = st.tracks[cert] ?? newTrack(); const blocked = health(t).state === "exam"; const now = Math.min(k.total, t.cleared + 1); const [pick, setPick] = useState<number | null>(null); const sel = k.levels[(pick ?? now) - 1]; const here = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (st.ready && t.cleared > 1) here.current?.scrollIntoView({ block: "center" }); }, [st.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const regions = useMemo(() => k.domains.map(d => ({ d, levels: k.levels.filter(l => l.domain === d.id) })), [k]);
  if (!st.ready) return <main className="page wide"><MapSkeleton /></main>;
  const x = (i: number) => W / 2 + SWAY[i % SWAY.length]; const y = (i: number) => i * H + H / 2;
  const trail = (from: number, to: number) => { let s = `M${x(from)} ${y(from)}`; for (let i = from + 1; i <= to; i++) s += `C${x(i - 1)} ${y(i - 1) + H / 2} ${x(i)} ${y(i) - H / 2} ${x(i)} ${y(i)}`; return s; };
  return <main className="page wide !space-y-8 max-lg:pb-72"><div className="flex items-center gap-5"><Arc value={t.cleared / k.total} size={104}><span className="text-center"><b className="block font-display text-3xl leading-none">{Math.min(t.cleared, k.total)}</b><span className="text-sm text-muted">of {k.total}</span></span></Arc>
      <div className="min-w-0"><h1 className="title">{nameOf(cert)} expedition</h1><p className="mt-2 max-w-prose">Clear levels one at a time, or take the next Checkpoint early to skip the levels before it. <Link className="font-bold text-primary underline underline-offset-4" to="/paths">Change path</Link></p></div></div>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"><div className="space-y-6">{blocked && <Decay t={t} />}{regions.map(({ d, levels }, r) => { const done = levels.filter(l => l.n <= t.cleared).length; const reach = levels.findIndex(l => l.n > t.cleared); const at = reach < 0 ? levels.length - 1 : reach - (levels[reach].n === now ? 0 : 1);
        return <section key={d.id} aria-labelledby={`d${r}`} className="card overflow-hidden"><header className="flex items-center gap-4 border-b border-line bg-raised p-4"><span className="float grid size-14 shrink-0 place-items-center rounded-xl bg-cobalt text-on-cobalt" style={{ animationDelay: `${r * -0.9}s` }}><Icon name={LANDMARK[r % LANDMARK.length]} className="size-8" /></span>
            <span className="min-w-0 flex-1"><h2 id={`d${r}`} className="heading">{d.name}</h2><span className="text-sm text-muted">{d.weight}% of the exam. Levels {d.from} to {d.to}.</span></span><Arc value={levels.length ? done / levels.length : 0} size={52}><span className="text-sm font-bold">{done}</span></Arc></header>
          <ol className="relative mx-auto" style={{ width: W, height: levels.length * H }}><svg aria-hidden className="absolute inset-0 overflow-visible" width={W} height={levels.length * H} fill="none" strokeWidth={7}><path d={trail(0, levels.length - 1)} className="trail stroke-edge" />{at > 0 && <path d={trail(0, at)} className="stroke-phosphor" strokeLinecap="round" opacity={.75} />}{at >= 0 && at < levels.length - 1 && done < levels.length && levels[0].n <= now && <path d={trail(at, Math.min(levels.length - 1, at + 1))} className="trail trail-live stroke-signal" />}</svg>
            {levels.map((l, i) => { const s = stateOf(t, l, blocked); const size = l.checkpoint ? 78 : 62; return <li key={l.n} className="absolute" style={{ left: x(i) - size / 2, top: y(i) - size / 2 }}>
              <button data-tour={l.n === now ? "level" : l.n === Math.min(k.total, nextCheckpoint(t)) ? "gate" : undefined} ref={l.n === now ? here : undefined} aria-pressed={sel.n === l.n} aria-label={`Level ${l.n}, ${l.title}. ${WORDS[s]}`} onClick={() => { play("tap"); setPick(l.n); }} style={{ width: size, height: size }} className={`press relative grid place-items-center border-2 border-transparent font-display text-2xl font-bold ${l.checkpoint ? "rounded-2xl" : "rounded-full"} ${FILL[s]} ${s === "next" ? "here" : ""} ${sel.n === l.n ? "outline outline-[3px] outline-offset-4 outline-primary" : ""}`}>
                {s === "locked" ? <Icon name={l.checkpoint ? "gate" : "lock"} className="size-6" /> : s === "done" ? <Icon name={l.checkpoint ? "gate" : "mastered"} className="size-7" /> : s === "skipped" ? <Icon name="skip" /> : l.checkpoint ? <Icon name="gate" className="size-8" /> : l.n}</button>
              {l.n === now && !blocked && <span aria-hidden className={`pointer-events-none absolute -top-2 ${x(i) > W / 2 ? "right-full mr-1" : "left-full ml-1"}`}><Character look={HOSTS[cert].look} mood="curious" size={62} /></span>}</li>; })}</ol></section>; })}</div>
      <aside aria-label="Selected level" aria-live="polite" className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 border-t border-line bg-surface p-4 md:left-60 md:bottom-0 lg:sticky lg:left-auto lg:top-6 lg:z-0 lg:space-y-6 lg:border-0 lg:bg-transparent lg:p-0"><Panel key={sel.n} l={sel} s={stateOf(t, sel, blocked)} t={t} blocked={blocked} /><div className="hidden space-y-6 lg:block">{!blocked && <Decay t={t} />}<div className="flex items-end gap-3"><Buddy look={HOSTS[cert].look} size={104} name={HOSTS[cert].name} /><p className="bubble text-sm">{t.cleared === 0 ? "Level 1 is the easy part. Tap me if you get bored." : `Checkpoint at level ${Math.min(k.total, nextCheckpoint(t))}. Think you know it already?`}</p></div></div></aside></div></main>;
}
function Panel({ l, s, t, blocked }: { l: Level; s: State; t: Track; blocked: boolean }) {
  const best = t.best[l.n]; const from = Math.max(1, l.n - LEG + 1);
  return <div className="motion-reveal space-y-3 lg:card lg:border lg:border-line lg:bg-surface lg:p-5 lg:rounded-xl"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-sm text-muted">Level {l.n}{l.parts > 1 ? `, part ${l.part} of ${l.parts}` : ""}</p><h2 className="heading">{l.title}</h2></div><span className={`badge ${s === "locked" ? "s-info" : s === "gate" ? "s-due" : s === "next" ? "s-learn" : "s-ok"}`}>{WORDS[s]}</span></div>
    <p className="text-sm text-muted">{s === "locked" ? (blocked && l.n > t.cleared ? "Locked until the Retention Exam is done." : l.checkpoint ? "Opens when you reach this stretch of the trail." : `Clear level ${t.cleared + 1} first, or skip ahead with the Checkpoint at level ${nextCheckpoint(t)}.`) : l.checkpoint ? `10 questions on levels ${from} to ${l.n - 1}. ${s === "gate" ? `Pass and you are credited for levels ${t.cleared + 1} to ${l.n - 1}.` : "You need 7 to pass."}` : `A short lesson, then 8 questions.${s === "skipped" ? " Credited by a Checkpoint, and open to replay." : ""}`}{best !== undefined && ` Best score ${best}%.`}</p>
    {s !== "locked" && <Link className="btn btn-primary w-full" to={`/lesson/${l.n}`} onClick={() => play("page")}>{l.checkpoint ? "See the Checkpoint" : l.n <= t.cleared ? "Review lesson" : "Open lesson"}</Link>}</div>;
}
