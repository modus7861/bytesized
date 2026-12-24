import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { dueKeys, finishLevel, finishRetention, health, isOpen, LEG, newTrack, passed, strength, type Track } from "../../shared/campaign";
import { checkpointQuestions, levelQuestions, recallQuestions, retentionQuestions, SIZE } from "../../shared/compose";
import { isDue } from "../../shared/srs";
import type { Cert, ScenarioRow } from "../../shared/types";
import Buddy from "../components/Buddy";
import Icon from "../components/Icon";
import Player, { type Result } from "../components/Player";
import { DrillSkeleton } from "../components/Skeleton";
import ShareProgress from "../components/ShareProgress";
import SoundToggle from "../components/SoundToggle";
import { Arc, Burst } from "../components/Status";
import { HOSTS, type Mood } from "../components/Character";
import { saveSession } from "../lib/bytesizedDb";
import { usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { change, nextIncident, trackOf, useStudy } from "../lib/study";

type Mode = "level" | "checkpoint" | "retention" | "refresher" | "recall" | "incident";
type Saved = { key: string; seed: string; results: Result[]; at: number };
const RUN = "bs:run"; const DAY = 864e5;
const loadRun = (key: string): Saved | null => { try { const r = JSON.parse(localStorage.getItem(RUN) ?? "null") as Saved | null; return r?.key === key && Date.now() - r.at < DAY && Array.isArray(r.results) ? r : null; } catch { return null; } };
const saveRun = (r: Saved | null) => { try { if (r) localStorage.setItem(RUN, JSON.stringify(r)); else localStorage.removeItem(RUN); } catch { /* storage blocked: this run starts over if the app closes */ } };

/** A new link means a new session, even when the route stays the same. */
export default function Play() { const { key } = useLocation(); const path = usePath(); return path ? <Session key={key} cert={path} /> : <Navigate to="/paths" replace />; }

function Session({ cert }: { cert: Cert }) {
  const nav = useNavigate(); const [params] = useSearchParams(); const st = useStudy(); const asked = params.get("mode"); const n = Number(params.get("n")); const k = st.campaigns[cert];
  const mode: Mode = asked === "level" ? (n % LEG ? "level" : "checkpoint") : asked === "retention" || asked === "recall" || asked === "incident" ? asked : "refresher"; const graded = mode === "level" || mode === "checkpoint" || mode === "retention"; const key = `${cert}|${mode}|${n || ""}|${SIZE.level}`; // the size is part of the key, so a session saved under other rules starts over
  const [q, setQ] = useState<ScenarioRow[] | null>(null); const [results, setResults] = useState<Result[]>([]); const [end, setEnd] = useState<{ before: Track; after: Track; pass: boolean } | null>(null); const [away, setAway] = useState(""); const run = useRef<Saved | null>(null); const exit = mode === "recall" ? "/recall" : mode === "level" || mode === "checkpoint" ? "/map" : "/home";
  useEffect(() => {
    if (!st.ready || q || away) return; const t = trackOf(cert); const owed = health(t).state === "exam";
    if (graded && mode !== "retention" && (!k.levels[n - 1] || !isOpen(t, n) || (owed && n > t.cleared))) return setAway(owed ? "/play?mode=retention" : "/map"); if (mode === "retention" && !owed) return setAway("/home");
    const r = (graded && loadRun(key)) || { key, seed: `${key}|${Date.now()}`, results: [], at: Date.now() }; run.current = r;
    const list = mode === "level" ? levelQuestions(st.lib, k.levels[n - 1], r.seed) : mode === "checkpoint" ? checkpointQuestions(st.lib, k, n, r.seed) : mode === "retention" ? retentionQuestions(st.lib, k, t.cleared, r.seed)
      : mode === "incident" ? [nextIncident(st, cert)].filter(x => x !== null) : mode === "recall" ? recallQuestions(st.lib, cert, ((params.get("ids") ?? "").split(",").filter(Boolean)), r.seed, SIZE.recall) : refresher(st, cert, t, r.seed);
    setResults(r.results.length < list.length ? r.results : []); setQ(list);
  }, [st, q, away, cert, graded, mode, n, k, key, params]);

  if (away) return <Navigate to={away} replace />; if (!q) return <DrillSkeleton refresher={mode === "refresher"} />;
  if (!q.length) return <main className="page"><Buddy look={HOSTS[cert].look} mood="relieved" size={120} name={HOSTS[cert].name} /><h1 className="title">Nothing to go over</h1><p>The refresher fills up when a term trips you up or comes due for review.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></main>;
  if (end || results.length >= q.length) return <Summary cert={cert} mode={mode} n={n} results={results} end={end} total={k.total} />;
  const i = results.length; let streak = 0; for (let j = i - 1; j >= 0 && results[j].ok; j--) streak++;
  const next = (r: Result) => { const all = [...results, r]; window.scrollTo(0, 0);
    if (all.length === q.length) { saveRun(null); const right = all.filter(x => x.ok).length; void saveSession({ cert_code: cert, mode, level: mode === "level" || mode === "checkpoint" ? n : null, right_count: right, total: q.length }).catch(() => {}); const before = trackOf(cert);
      if (mode === "level" || mode === "checkpoint") { const after = change(cert, t => finishLevel(t, n, right, q.length)); const pass = passed(mode, right, q.length); setEnd({ before, after, pass }); play(pass ? (mode === "checkpoint" ? "checkpoint" : "mastered") : "page"); }
      else if (mode === "retention") { let kept = false; const after = change(cert, t => { const x = finishRetention(t, right, q.length); kept = x.kept; return x.track; }); setEnd({ before, after, pass: kept }); play(kept ? "checkpoint" : "decay"); }
      else play("mastered"); }
    else if (graded && run.current) saveRun(run.current = { ...run.current, results: all, at: Date.now() });
    setResults(all); };
  return <main className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-10 border-b border-line bg-surface"><div className="mx-auto flex max-w-3xl items-center gap-3 px-2 py-1.5 md:px-8">
      <button className="press grid size-12 place-items-center rounded-lg" aria-label={graded ? "Close. You can pick this up again within a day" : "Close"} onClick={() => nav(exit)}><Icon name="close" /></button>
      <div role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={q.length} aria-valuenow={i} className="flex flex-1 gap-1">{q.map((x, j) => <span key={x.id} className={`h-2 flex-1 overflow-hidden rounded-full bg-line`}><span className={`progress rounded-full ${results[j]?.ok === false ? "bg-coral" : "bg-phosphor"}`} style={{ transform: `scaleX(${j < i ? 1 : 0})` }} /></span>)}</div>
      {streak >= 2 && <span key={streak} className="badge s-due motion-settle"><Icon name="bolt" className="size-4" />{streak}<span className="sr-only"> in a row</span></span>}<span className="text-sm tabular-nums text-muted">{i + 1} of {q.length}</span><SoundToggle /></div></header>
    <Player key={`${q[i].id}-${i}`} s={q[i]} mode={mode} streak={streak} last={i + 1 === q.length} onNext={next} onClose={() => nav(exit)} /></main>;
}
/** About two minutes: written incidents that are due, then terms that are due or shaky, then terms from cleared levels. */
export function refresher(st: ReturnType<typeof useStudy>, cert: Cert, t: Track, seed: string): ScenarioRow[] {
  const due = st.lib.questions.filter(q => { const p = st.progress.get(q.id); return q.cert_code === cert && !!p && isDue(p); }).slice(0, 2); const ids = [...new Set([...dueKeys(t), ...Object.keys(t.recall).filter(id => strength(t.recall[id]) === "shaky")])];
  return [...recallQuestions(st.lib, cert, ids, seed, SIZE.refresher - due.length), ...due];
}

function Summary({ cert, mode, n, results, end, total }: { cert: Cert; mode: Mode; n: number; results: Result[]; end: { before: Track; after: Track; pass: boolean } | null; total: number }) {
  const { terms } = useStudy(); const guide = HOSTS[cert]; const right = results.filter(r => r.ok).length; const of = results.length; const good = end ? end.pass : right >= of / 2; const missed = [...new Set(results.flatMap(r => r.missed))].flatMap(id => terms.get(id) ?? []).slice(0, 6);
  const { before, after } = end ?? { before: newTrack(), after: newTrack() }; const skipped = after.cleared - before.cleared - 1; const done = after.cleared >= total; const again = `/play?mode=${mode === "checkpoint" ? "level" : mode}${n ? `&n=${n}` : ""}`;
  const [title, text, mood]: [string, string, Mood] = mode === "retention" ? (good ? ["You kept every level", `${right} of ${of}. All ${after.cleared} levels stay cleared and the clock starts over.`, "relieved"] : [`Back to level ${after.cleared}`, `${right} of ${of}, and 7 was the line. You go back one Checkpoint, from level ${before.cleared}. Your best scores and Almanac progress stay, and the next Checkpoint can bring the levels back in one go.`, "encouraging"])
    : mode === "checkpoint" ? (good ? [done ? "Expedition complete" : "Checkpoint passed", `${right} of ${of}.${skipped > 0 ? ` Levels ${before.cleared + 1} to ${n - 1} are credited. Replay any of them from the map.` : ""}${done ? " Every level is cleared. Keep it fresh with refreshers until exam day." : ""}`, "hyped"] : ["Not this time", `${right} of ${of}, and 7 passes. Nothing is lost. The terms below are the ones to look at.`, "encouraging"])
    : mode === "level" ? (good ? [`Level ${n} cleared`, `${right} of ${of} right.`, right === of ? "hyped" : "proud"] : ["So close", `${right} of ${of}, and 5 clears the level. The lesson has what you need.`, "encouraging"]) : [good ? "Nicely refreshed" : "Good to know now", `${right} of ${of} right. ${mode === "incident" ? "It comes back when it is due." : "Misses come back sooner, hits come back later."}`, good ? "proud" : "encouraging"];
  const [to, cta] = end && !good && mode !== "retention" ? [again, "Try again"] : mode === "retention" || done ? ["/map", "Open the map"] : end ? [`/lesson/${Math.min(total, after.cleared + 1)}`, `Next: level ${Math.min(total, after.cleared + 1)}`] : ["/home", "Back to Home"];
  return <main className="page max-md:pb-56 md:pt-20"><section className="flex flex-col items-center gap-5 text-center"><div className="relative">{good && <Burst />}<Arc value={right / of} size={196} tone={good ? "stroke-phosphor" : "stroke-amber"}><Buddy look={guide.look} mood={mood} size={140} name={guide.name} /></Arc></div>
      <div className="stagger space-y-2"><h1 className="title" tabIndex={-1}>{title}</h1><p role="status" className="mx-auto max-w-prose text-lg">{text}</p></div>{end && good && <ShareProgress cert={cert} className="btn btn-small" />}</section>
    {!!missed.length && <section className="motion-reveal space-y-3"><h2 className="heading">Worth another look</h2><ul className="flex flex-wrap gap-2">{missed.map(e => <li key={e.id}><Link className="btn btn-small" to={`/almanac?term=${e.id}`}><Icon name="book" className="size-4 text-primary" />{e.term}</Link></li>)}</ul>{mode !== "recall" && <Link className="btn action" to={`/play?mode=recall&ids=${missed.flatMap(e => [`s:${e.id}`]).join(",")}`}><Icon name="cards" className="size-5" />Refresh these now</Link>}</section>}
    <div className="dock bg-surface md:!border-0 md:!bg-transparent"><div className="flex flex-col gap-2 p-4 md:flex-row md:justify-center md:p-0"><Link className="btn btn-primary action" to={to}>{cta}</Link>{mode === "level" && !good && <Link className="btn action" to={`/lesson/${n}`}>Reread the lesson</Link>}{mode !== "level" || good ? <Link className="btn action" to="/home">Home</Link> : null}</div></div></main>;
}
