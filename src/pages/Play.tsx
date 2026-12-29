import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { whereAt, type Mode, type Result } from "@bytesized/shared/draft";
import type { Cert } from "@bytesized/shared/types";
import { useRuns } from "@bytesized/shared/app/drafts";
import { useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { canEnter, resumeLink, resumeText, RUN_NAME, summary, useSession, type End } from "@bytesized/shared/app/session";
import { useStudy } from "@bytesized/shared/app/study";
import { FINISH } from "@bytesized/shared/art/finish";
import { useStreak } from "@bytesized/shared/app/streak";
import Buddy from "../components/Buddy";
import { HOSTS } from "../components/Character";
import Finish from "../components/Finish";
import Icon, { type IconName } from "../components/Icon";
import Player from "../components/Player";
import ShareProgress from "../components/ShareProgress";
import { DrillSkeleton } from "../components/Skeleton";
import SoundToggle from "../components/SoundToggle";
import { Arc, Burst } from "../components/Status";
import { play, voice } from "../lib/sound";

/** A new link means a new session, even when the route stays the same. */
export default function Play() { const { key } = useLocation(); const path = usePath(); return path ? <Session key={key} cert={path} /> : <Navigate to="/paths" replace />; }

function Session({ cert }: { cert: Cert }) {
  const nav = useNavigate(); const [params] = useSearchParams(); const st = useStudy(cert); const n = Number(params.get("n"));
  const { mode, total, run: d, questions: q, results, i, streak, end, back, other, away, over, exit, canRestart, keep, next, resume, restart } = useSession(cert, st, { mode: params.get("mode"), n, ids: params.get("ids") ?? "", resume: params.has("resume") }, { play, top: () => window.scrollTo(0, 0) });

  if (away) return <Navigate to={away} replace />;
  if (other) return <main className="page"><Buddy look={HOSTS[cert].look} mood="curious" size={120} name={HOSTS[cert].name} /><h1 className="title">Resume where you left off?</h1><p>You have an unfinished {RUN_NAME[mode]}: question {whereAt(other)} of {other.questions.length}. Starting a new one replaces it.</p><div className="flex flex-col gap-3 md:flex-row"><button className="btn btn-primary action" onClick={resume}>Resume</button><button className="btn action" onClick={restart}>Start new</button></div></main>;
  if (!q) return <DrillSkeleton mode={mode} n={n} />;
  if (!q.length) return <main className="page"><Buddy look={HOSTS[cert].look} mood="relieved" size={120} name={HOSTS[cert].name} /><h1 className="title">Nothing to go over</h1><p>The refresher fills up when a term trips you up or comes due for review.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></main>;
  if (over || !d) return <Summary cert={cert} mode={mode} n={n} results={results} end={end} total={total} />;
  return <main className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-10 border-b border-line bg-surface"><div className="mx-auto flex max-w-3xl items-center gap-3 px-2 py-1.5 md:px-8">
      <button className="press grid size-12 place-items-center rounded-lg" aria-label="Close. Your place is saved" onClick={() => nav(exit)}><Icon name="close" /></button>
      <div role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={q.length} aria-valuenow={i} className="flex flex-1 gap-1">{q.map((x, j) => <span key={`${x.id}${j}`} className={`h-2 flex-1 overflow-hidden rounded-full bg-line`}><span className={`progress rounded-full ${results[j]?.ok === false ? "bg-coral" : "bg-phosphor"}`} style={{ transform: `scaleX(${j < i ? 1 : 0})` }} /></span>)}</div>
      {streak >= 2 && <span key={streak} className="badge s-due motion-settle"><Icon name="bolt" className="size-4" />{streak}<span className="sr-only"> in a row</span></span>}<span className="text-sm tabular-nums text-muted">{i + 1} of {q.length}</span><SoundToggle /></div></header>
    {back && <div role="status" className="motion-reveal mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pt-3 text-sm md:px-10"><Icon name="mastered" className="size-5 shrink-0 text-ok" /><p className="flex-1">Picked up where you left off.</p>{canRestart && <button className="btn btn-small" onClick={restart}>Start over</button>}</div>}
    <Player key={`${d.id}-${i}`} s={q[i]} seed={d.seed} mode={mode} streak={streak} last={i + 1 === q.length} cur={d.cur} onCur={(c, soon) => keep(d.id, i, c, soon)} onNext={next} onClose={() => nav(exit)} /></main>;
}
/** One tap back into whatever was left open. Shown on Home, so nothing half done is ever out of sight. */
export function Resume({ cert }: { cert: Cert }) {
  const d = useRuns(cert).find(d => canEnter(cert, d)); if (!d) return null;
  return <Link to={resumeLink(d)} onClick={() => play("page")} className="card press lift motion-reveal flex min-h-20 items-center gap-4 border-primary p-4"><Icon name="bolt" className="size-8 text-primary" /><span className="min-w-0 flex-1"><b className="block font-display text-lg leading-tight">Resume where you left off</b><span className="text-sm text-muted">{resumeText(d)}</span></span><Icon name="next" className="size-5 text-muted" /></Link>;
}
/** Counts up to a number once the character has landed. */
function useCount(to: number, wait: number) { const [n, set] = useState(0); useEffect(() => { let i = 0; let t = setTimeout(function step() { set(Math.round((to * ++i) / 12)); if (i < 12) t = setTimeout(step, 45); }, wait); return () => clearTimeout(t); }, [to, wait]); return n; }
function Tally({ right, of, xp, wait }: { right: number; of: number; xp: number; wait: number }) {
  const n = useCount(xp, wait); const { streak } = useStreak(); const cell = (icon: IconName, v: string, l: string) => <li className="card grow p-3"><span className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold tabular-nums"><Icon name={icon} className="size-5 text-due" />{v}</span><span className="text-sm text-muted">{l}</span></li>;
  return <ul aria-label="This run" className="flex w-full max-w-md gap-2">{cell("mastered", `${right}/${of}`, "right")}{xp > 0 && cell("bolt", `+${n}`, "XP")}{cell("flame", String(streak.now), streak.now === 1 ? "day streak" : "days in a row")}</ul>;
}
function Summary({ cert, mode, n, results, end, total }: { cert: Cert; mode: Mode; n: number; results: Result[]; end: End | null; total: number }) {
  const { terms } = useStudy(cert); const mine = useAvatar(); const { right, of, good, title, text, mood, act, finish, to, cta, missed: ids } = summary(mode, n, results, end, total); const missed = ids.flatMap(id => terms.get(id) ?? []).slice(0, 6); const { line } = useStreak(); useEffect(() => { if (!good || finish) return; const t = setTimeout(() => voice(mine.kind), 1300); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, after the fanfare
  return <main className="page max-md:pb-56 md:pt-10"><section className="flex flex-col items-center gap-5 text-center">{finish ? <Finish look={mine} mood={mood} how={finish.how} sign={finish.sign} cue={finish.cue} /> : <div className="relative">{good && <Burst />}<Arc value={right / of} size={196} tone={good ? "stroke-phosphor" : "stroke-amber"}><Buddy look={mine} mood={mood} act={act} size={140} name="your character" /></Arc></div>}
      <div className="stagger space-y-2"><h1 className="title" tabIndex={-1}>{title}</h1><p role="status" className="mx-auto max-w-prose text-lg">{text}</p>{finish?.how === "perfect" && <p className="badge s-ok mx-auto"><Icon name="mastered" className="size-4" />Perfect finish, no misses</p>}</div>{finish && end && <><Tally right={right} of={of} xp={end.xp} wait={FINISH[mine.kind][finish.how].ms * 0.8} /><p className="text-sm text-muted">{line}</p></>}{end && good && <ShareProgress cert={cert} className="btn btn-small" />}</section>
    {!!missed.length && <section className="motion-reveal space-y-3"><h2 className="heading">Worth another look</h2><ul className="flex flex-wrap gap-2">{missed.map(e => <li key={e.id}><Link className="btn btn-small" to={`/almanac?cert=${encodeURIComponent(cert)}&term=${e.id}`}><Icon name="book" className="size-4 text-primary" />{e.term}</Link></li>)}</ul>{mode !== "recall" && <Link className="btn action" to={`/play?mode=recall&ids=${missed.flatMap(e => [`s:${e.id}`]).join(",")}`}><Icon name="cards" className="size-5" />Refresh these now</Link>}</section>}
    <div className="dock bg-surface md:!border-0 md:!bg-transparent"><div className="flex flex-col gap-2 p-4 md:flex-row md:justify-center md:p-0"><Link className="btn btn-primary action" to={to}>{cta}</Link>{mode === "level" && !good && <Link className="btn action" to={`/lesson/${n}`}>Reread the lesson</Link>}{mode !== "level" || good ? <Link className="btn action" to="/home">Home</Link> : null}</div></div></main>;
}
