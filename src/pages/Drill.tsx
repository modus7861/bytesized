import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { returnsIn } from "../../shared/srs";
import type { ScenarioRow } from "../../shared/types";
import Character from "../components/Character";
import Icon from "../components/Icon";
import Player, { type Result } from "../components/Player";
import { DrillSkeleton } from "../components/Skeleton";
import Buddy from "../components/Buddy";
import SoundToggle from "../components/SoundToggle";
import { tagLabel } from "../data/tracks";
import { useAvatar } from "../lib/prefs";
import { useCatalog } from "../lib/useCatalog";

/** A new link means a new session, even when the route stays the same. */
export default function Drill() { const { key } = useLocation(); return <Session key={key} />; }

function Session() {
  const nav = useNavigate(); const [params] = useSearchParams(); const cat = useCatalog(); const look = useAvatar(); const refresher = params.get("mode") === "refresher";
  const [q, setQ] = useState<ScenarioRow[] | null>(null); const [i, setI] = useState(0); const [results, setResults] = useState<Result[]>([]);
  const back = (() => { const b = params.get("back") ?? "/home"; return /^\/(?![/\\])/.test(b) ? b : "/home"; })();
  useEffect(() => {
    if (!cat.ready || q) return;
    const id = params.get("id"), cert = params.get("cert");
    setQ(id ? cat.scenarios.filter(s => s.id === id || `seed-${s.slug}` === id) : refresher ? cat.refresher : cert ? cat.queueFor(cert) : []);
  }, [cat.ready, cat.scenarios, cat.refresher, cat.queueFor, params, q, refresher]);

  if (!q) return <DrillSkeleton refresher={refresher} />;
  if (!q.length) return <main className="page"><Character look={look} size={120} /><h1 className="title">Nothing to practice here</h1><p>The refresher fills up when an incident trips you up or comes due for review.</p><Link className="btn btn-primary action" to={back}>Go back</Link></main>;
  if (i >= q.length) return <Summary results={results} deck={cat.refresher.length} back={back} />;
  const s = q[i];
  const next = (r: Result) => { setResults([...results, r]); setI(i + 1); window.scrollTo(0, 0); if (i + 1 === q.length) void cat.reload(); };
  return <main className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-10 border-b border-line bg-surface"><div className="mx-auto flex max-w-3xl items-center gap-3 px-2 py-1.5 md:px-8">
      <button className="grid size-12 place-items-center rounded-xl" onClick={() => nav(back)} aria-label="Close and save for later"><Icon name="close" /></button>
      <div role="progressbar" aria-label={refresher ? "Refresher progress" : "Progress"} aria-valuemin={0} aria-valuemax={q.length} aria-valuenow={i} aria-valuetext={`Incident ${i + 1} of ${q.length}`} className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="progress bg-primary" style={{ transform: `scaleX(${(i + 0.5) / q.length})` }} /></div>
      <span aria-hidden className="px-2 text-sm font-bold">{i + 1} of {q.length}</span><SoundToggle className="md:hidden" /></div></header>
    <Player key={s.id} s={s} mode={params.get("id") ? "single" : refresher ? "refresher" : "track"} why={refresher && cat.weakTags.includes(s.payload.misconception_tag) ? tagLabel(s.payload.misconception_tag) : undefined} last={i + 1 === q.length} onNext={next} onClose={() => nav(back)} /></main>;
}

/** Closes the loop: what happened, and when each incident returns. No score chasing. */
function Summary({ results, deck, back }: { results: Result[]; deck: number; back: string }) {
  const look = useAvatar(); const good = results.filter(r => r.ok).length; const missed = results.length - good;
  const cleared = [...new Set(results.flatMap(r => r.recovered ? [tagLabel(r.s.payload.misconception_tag)] : []))]; const days = results.find(r => r.milestone)?.milestone;
  return <main className="page"><div className={missed ? "size-[120px]" : "pulse size-[120px]"}><Buddy look={look} mood={days || cleared.length ? "proud" : missed ? "encouraging" : "celebrating"} size={120} name="your character" /></div><h1 className="title">{!missed ? "All clear" : good ? "Good work. Here is what to revisit" : "Here is what to revisit"}</h1>
    <p className="text-lg">{good} of {results.length} correct.{missed ? ` ${good ? "The rest" : "Missed incidents"} come back sooner, while they are still fresh.` : " The gaps between reviews get longer from here."}</p>
    {days && <p className="notice s-learn motion-settle"><Icon name="mastered" className="mt-0.5 size-5" /><span><b>{days} days of practice.</b> They all count, whatever gaps came between them.</span></p>}
    {cleared.length > 0 && <p className="notice s-ok motion-settle"><Icon name="mastered" className="mt-0.5 size-5" /><span><b>Weak spot cleared:</b> {cleared.join(", ")}.</span></p>}
    <ul className="card divide-y divide-line">{results.map(r => <li key={r.s.id} className="flex items-center gap-3 p-4"><span className={r.ok ? "text-ok" : "text-miss"}><Icon name={r.ok ? "mastered" : "missed"} /></span>
      <span><b className="block">{r.s.title}</b><span className="text-sm text-muted">{r.ok ? "Correct" : "Missed"}{r.progress ? `, back ${returnsIn(r.progress)}` : ""}</span></span></li>)}</ul>
    <div className="flex flex-col items-center gap-3 md:flex-row md:gap-6"><Link className="btn btn-primary action" to={back} replace>Done</Link>
    {missed > 0 && deck > 0 && <Link className="link" to={`/drill?mode=refresher&back=${encodeURIComponent(back)}`} replace>Or start your 2-minute refresher now</Link>}</div></main>;
}
