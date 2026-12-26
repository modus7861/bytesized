import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { dueKeys, finishLevel, finishRetention, health, isOpen, LEG, newTrack, passed, strength, type Track } from "../../shared/campaign";
import { checkpointQuestions, levelQuestions, recallQuestions, retentionQuestions, SIZE } from "../../shared/compose";
import { newRun, runKey, whereAt, type Cur, type Mode, type Result, type RunDraft } from "../../shared/draft";
import { isDue } from "../../shared/srs";
import type { Cert, ScenarioRow } from "../../shared/types";
import Buddy from "../components/Buddy";
import Icon from "../components/Icon";
import Player from "../components/Player";
import { DrillSkeleton } from "../components/Skeleton";
import ShareProgress from "../components/ShareProgress";
import SoundToggle from "../components/SoundToggle";
import { Arc, Burst } from "../components/Status";
import { HOSTS, type Mood } from "../components/Character";
import { saveSession } from "../lib/bytesizedDb";
import { endRun, getRun, saveRun, useRuns } from "../lib/drafts";
import { usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { change, nextIncident, trackOf, useStudy } from "../lib/study";

/** Before 5.5 one session was kept in local storage without its questions. Its answers so far move over once. */
function oldRun(cert: Cert, mode: Mode, n: number): { seed: string; results: Result[] } | null {
  try { const r = JSON.parse(localStorage.getItem("bs:run") ?? "null"); if (r?.key !== `${cert}|${mode}|${n || ""}|${SIZE.level}`) return null; localStorage.removeItem("bs:run"); return Date.now() - r.at < 864e5 && Array.isArray(r.results) ? r : null; } catch { return null; }
}
/** A new link means a new session, even when the route stays the same. */
export default function Play() { const { key } = useLocation(); const path = usePath(); return path ? <Session key={key} cert={path} /> : <Navigate to="/paths" replace />; }

function Session({ cert }: { cert: Cert }) {
  const nav = useNavigate(); const [params] = useSearchParams(); const st = useStudy(cert); const asked = params.get("mode"); const n = Number(params.get("n")); const k = st.campaigns[cert]; const ids = params.get("ids") ?? "";
  const mode: Mode = asked === "level" ? (n % LEG ? "level" : "checkpoint") : asked === "retention" || asked === "recall" || asked === "incident" ? asked : "refresher"; const key = runKey(cert, mode, n);
  /** The session is kept in a ref, because an answer in progress changes it many times without anything here needing to redraw. */
  const run = useRef<RunDraft | null>(null); const [, draw] = useState(0); const [back, setBack] = useState(false); const [other, setOther] = useState<RunDraft | null>(null); const [end, setEnd] = useState<{ before: Track; after: Track; pass: boolean } | null>(null); const [over, setOver] = useState(false); const [away, setAway] = useState("");
  const exit = mode === "recall" ? "/recall" : mode === "level" || mode === "checkpoint" ? "/map" : "/home"; const q = run.current?.questions ?? null;

  const deal = (seed = `${key}|${Date.now()}`, results: Result[] = []) => {
    const t = trackOf(cert);
    const list = mode === "level" ? levelQuestions(st.lib, k.levels[n - 1], seed) : mode === "checkpoint" ? checkpointQuestions(st.lib, k, n, seed) : mode === "retention" ? retentionQuestions(st.lib, k, t.cleared, seed)
      : mode === "incident" ? [nextIncident(st, cert)].filter(x => x !== null) : mode === "recall" ? recallQuestions(st.lib, cert, ids.split(",").filter(Boolean), seed, SIZE.recall) : refresher(st, cert, t, seed);
    run.current = { ...newRun({ cert, mode, n, seed, ids: ids || undefined, questions: list, id: crypto.randomUUID() }), results: results.length < list.length ? results : [] }; setOther(null); setBack(false); draw(x => x + 1);
  };
  const pickUp = (d: RunDraft) => { run.current = d; setOther(null); setBack(true); draw(x => x + 1); if (d.results.length >= d.questions.length) finish(d); };
  useEffect(() => {
    if (!st.ready || run.current || other || away) return; const t = trackOf(cert); const owed = health(t).state === "exam";
    if ((mode === "level" || mode === "checkpoint") && (!k.levels[n - 1] || !isOpen(t, n) || (owed && n > t.cleared))) return setAway(owed ? "/play?mode=retention" : "/map"); if (mode === "retention" && !owed) { const d = getRun(key); if (d) endRun(d); return setAway("/home"); }
    const d = getRun(key); if (d && (d.ids ?? "") === ids) return pickUp(d); if (d) return params.has("resume") ? pickUp(d) : setOther(d);
    const old = oldRun(cert, mode, n); deal(old?.seed, old?.results); if (old?.results.length) saveRun(run.current!, true);
  }); // runs until the session is dealt, then does nothing

  const keep = (id: string, i: number, cur: Cur, soon?: boolean) => { const d = run.current; if (!d || d.id !== id || d.results.length !== i) return; saveRun(run.current = { ...d, cur }, soon); }; // a question that is already passed has nothing left to say
  const finish = (d: RunDraft) => {
    const all = d.results; const right = all.filter(x => x.ok).length; const of = d.questions.length; const before = trackOf(cert); setOver(true);
    if (mode === "level" || mode === "checkpoint") { const after = change(cert, t => finishLevel(t, n, right, of)); const pass = passed(mode, right, of); setEnd({ before, after, pass }); play(pass ? (mode === "checkpoint" ? "checkpoint" : "mastered") : "page"); }
    else if (mode === "retention") { let kept = false; const after = change(cert, t => { const x = finishRetention(t, right, of); kept = x.kept; return x.track; }); setEnd({ before, after, pass: kept }); play(kept ? "checkpoint" : "decay"); }
    else play("mastered");
    void saveSession(d.id, { cert_code: cert, mode, level: mode === "level" || mode === "checkpoint" ? n : null, right_count: right, total: of }).catch(() => {}).then(() => endRun(d)); // the draft goes only once the result is stored
  };
  const next = (r: Result) => { const d = run.current!; window.scrollTo(0, 0); setBack(false); const x: RunDraft = { ...d, results: [...d.results, r], cur: null, spent: d.spent + (d.cur?.spent ?? 0) }; run.current = x; saveRun(x, true); if (x.results.length >= x.questions.length) finish(x); draw(v => v + 1); };

  if (away) return <Navigate to={away} replace />;
  if (other) return <main className="page"><Buddy look={HOSTS[cert].look} mood="curious" size={120} name={HOSTS[cert].name} /><h1 className="title">Resume where you left off?</h1><p>You have an unfinished {RUN_NAME[mode]}: question {whereAt(other)} of {other.questions.length}. Starting a new one replaces it.</p><div className="flex flex-col gap-3 md:flex-row"><button className="btn btn-primary action" onClick={() => pickUp(other)}>Resume</button><button className="btn action" onClick={() => { endRun(other); deal(); }}>Start new</button></div></main>;
  if (!q) return <DrillSkeleton mode={mode} n={n} />;
  if (!q.length) return <main className="page"><Buddy look={HOSTS[cert].look} mood="relieved" size={120} name={HOSTS[cert].name} /><h1 className="title">Nothing to go over</h1><p>The refresher fills up when a term trips you up or comes due for review.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></main>;
  const d = run.current!; const results = d.results;
  if (over || results.length >= q.length) return <Summary cert={cert} mode={mode} n={n} results={results} end={end} total={k.total} />;
  const i = results.length; let streak = 0; for (let j = i - 1; j >= 0 && results[j].ok; j--) streak++; const again = mode !== "retention";
  return <main className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-10 border-b border-line bg-surface"><div className="mx-auto flex max-w-3xl items-center gap-3 px-2 py-1.5 md:px-8">
      <button className="press grid size-12 place-items-center rounded-lg" aria-label="Close. Your place is saved" onClick={() => nav(exit)}><Icon name="close" /></button>
      <div role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={q.length} aria-valuenow={i} className="flex flex-1 gap-1">{q.map((x, j) => <span key={`${x.id}${j}`} className={`h-2 flex-1 overflow-hidden rounded-full bg-line`}><span className={`progress rounded-full ${results[j]?.ok === false ? "bg-coral" : "bg-phosphor"}`} style={{ transform: `scaleX(${j < i ? 1 : 0})` }} /></span>)}</div>
      {streak >= 2 && <span key={streak} className="badge s-due motion-settle"><Icon name="bolt" className="size-4" />{streak}<span className="sr-only"> in a row</span></span>}<span className="text-sm tabular-nums text-muted">{i + 1} of {q.length}</span><SoundToggle /></div></header>
    {back && <div role="status" className="motion-reveal mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pt-3 text-sm md:px-10"><Icon name="mastered" className="size-5 shrink-0 text-ok" /><p className="flex-1">Picked up where you left off.</p>{again && <button className="btn btn-small" onClick={() => { endRun(d); deal(); }}>Start over</button>}</div>}
    <Player key={`${d.id}-${i}`} s={q[i]} seed={d.seed} mode={mode} streak={streak} last={i + 1 === q.length} cur={d.cur} onCur={(c, soon) => keep(d.id, i, c, soon)} onNext={next} onClose={() => nav(exit)} /></main>;
}
const RUN_NAME: Record<Mode, string> = { level: "level", checkpoint: "Checkpoint", retention: "Retention Exam", refresher: "refresher", recall: "card quiz", incident: "incident" };
/** One tap back into whatever was left open. Shown on Home, so nothing half done is ever out of sight. */
export function Resume({ cert }: { cert: Cert }) {
  const d = useRuns(cert).find(d => canEnter(cert, d)); if (!d) return null;
  const to = `/play?mode=${d.mode === "checkpoint" ? "level" : d.mode}${d.mode === "level" || d.mode === "checkpoint" ? `&n=${d.n}` : ""}&resume=1`;
  return <Link to={to} onClick={() => play("page")} className="card press lift motion-reveal flex min-h-20 items-center gap-4 border-primary p-4"><Icon name="bolt" className="size-8 text-primary" /><span className="min-w-0 flex-1"><b className="block font-display text-lg leading-tight">Resume where you left off</b><span className="text-sm text-muted">{d.mode === "level" ? `Level ${d.n}` : d.mode === "checkpoint" ? `Checkpoint at level ${d.n}` : RUN_NAME[d.mode][0].toUpperCase() + RUN_NAME[d.mode].slice(1)}, question {whereAt(d)} of {d.questions.length}</span></span><Icon name="next" className="size-5 text-muted" /></Link>;
}
function canEnter(cert: Cert, d: RunDraft) { const t = trackOf(cert); const owed = health(t).state === "exam"; return d.mode === "retention" ? owed : d.mode === "level" || d.mode === "checkpoint" ? isOpen(t, d.n) && !(owed && d.n > t.cleared) : true; }
/** About two minutes: written incidents that are due, then terms that are due or shaky, then terms from cleared levels. */
export function refresher(st: ReturnType<typeof useStudy>, cert: Cert, t: Track, seed: string): ScenarioRow[] {
  const due = st.lib.questions.filter(q => { const p = st.progress.get(q.id); return !!p && isDue(p); }).slice(0, 2); const ids = [...new Set([...dueKeys(t), ...Object.keys(t.recall).filter(id => strength(t.recall[id]) === "shaky")])];
  return [...recallQuestions(st.lib, cert, ids, seed, SIZE.refresher - due.length), ...due];
}

function Summary({ cert, mode, n, results, end, total }: { cert: Cert; mode: Mode; n: number; results: Result[]; end: { before: Track; after: Track; pass: boolean } | null; total: number }) {
  const { terms } = useStudy(cert); const guide = HOSTS[cert]; const right = results.filter(r => r.ok).length; const of = results.length; const good = end ? end.pass : right >= of / 2; const missed = [...new Set(results.flatMap(r => r.missed))].flatMap(id => terms.get(id) ?? []).slice(0, 6);
  const { before, after } = end ?? { before: newTrack(), after: newTrack() }; const skipped = after.cleared - before.cleared - 1; const done = after.cleared >= total; const again = `/play?mode=${mode === "checkpoint" ? "level" : mode}${n ? `&n=${n}` : ""}`;
  const [title, text, mood]: [string, string, Mood] = mode === "retention" ? (good ? ["You kept every level", `${right} of ${of}. All ${after.cleared} levels stay cleared and the clock starts over.`, "relieved"] : [`Back to level ${after.cleared}`, `${right} of ${of}, and 7 was the line. You go back one Checkpoint, from level ${before.cleared}. Your best scores and Almanac progress stay, and the next Checkpoint can bring the levels back in one go.`, "encouraging"])
    : mode === "checkpoint" ? (good ? [done ? "Expedition complete" : "Checkpoint passed", `${right} of ${of}.${skipped > 0 ? ` Levels ${before.cleared + 1} to ${n - 1} are credited. Replay any of them from the map.` : ""}${done ? " Every level is cleared. Keep it fresh with refreshers until exam day." : ""}`, "hyped"] : ["Not this time", `${right} of ${of}, and 7 passes. Nothing is lost. The terms below are the ones to look at.`, "encouraging"])
    : mode === "level" ? (good ? [`Level ${n} cleared`, `${right} of ${of} right.`, right === of ? "hyped" : "proud"] : ["So close", `${right} of ${of}, and 5 clears the level. The lesson has what you need.`, "encouraging"]) : [good ? "Nicely refreshed" : "Good to know now", `${right} of ${of} right. ${mode === "incident" ? "It comes back when it is due." : "Misses come back sooner, hits come back later."}`, good ? "proud" : "encouraging"];
  const [to, cta] = end && !good && mode !== "retention" ? [again, "Try again"] : mode === "retention" || done ? ["/map", "Open the map"] : end ? [`/lesson/${Math.min(total, after.cleared + 1)}`, `Next: level ${Math.min(total, after.cleared + 1)}`] : ["/home", "Back to Home"];
  return <main className="page max-md:pb-56 md:pt-20"><section className="flex flex-col items-center gap-5 text-center"><div className="relative">{good && <Burst />}<Arc value={right / of} size={196} tone={good ? "stroke-phosphor" : "stroke-amber"}><Buddy look={guide.look} mood={mood} size={140} name={guide.name} /></Arc></div>
      <div className="stagger space-y-2"><h1 className="title" tabIndex={-1}>{title}</h1><p role="status" className="mx-auto max-w-prose text-lg">{text}</p></div>{end && good && <ShareProgress cert={cert} className="btn btn-small" />}</section>
    {!!missed.length && <section className="motion-reveal space-y-3"><h2 className="heading">Worth another look</h2><ul className="flex flex-wrap gap-2">{missed.map(e => <li key={e.id}><Link className="btn btn-small" to={`/almanac?cert=${encodeURIComponent(cert)}&term=${e.id}`}><Icon name="book" className="size-4 text-primary" />{e.term}</Link></li>)}</ul>{mode !== "recall" && <Link className="btn action" to={`/play?mode=recall&ids=${missed.flatMap(e => [`s:${e.id}`]).join(",")}`}><Icon name="cards" className="size-5" />Refresh these now</Link>}</section>}
    <div className="dock bg-surface md:!border-0 md:!bg-transparent"><div className="flex flex-col gap-2 p-4 md:flex-row md:justify-center md:p-0"><Link className="btn btn-primary action" to={to}>{cta}</Link>{mode === "level" && !good && <Link className="btn action" to={`/lesson/${n}`}>Reread the lesson</Link>}{mode !== "level" || good ? <Link className="btn action" to="/home">Home</Link> : null}</div></div></main>;
}
