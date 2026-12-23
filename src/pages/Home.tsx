import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { PREF_OK } from "../../shared/prefs";
import type { Cert } from "../../shared/types";
import Buddy from "../components/Buddy";
import Character, { HOSTS, type Mood } from "../components/Character";
import Icon from "../components/Icon";
import Readiness from "../components/Readiness";
import { CardSkeleton, ListSkeleton, TracksSkeleton } from "../components/Skeleton";
import { SampleBadge } from "../components/Status";
import { STAGES, useSync } from "../components/SyncPill";
import TelemetryChoice from "../components/TelemetryChoice";
import { KIND, tagLabel, TRACKS } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { savePath, useAvatar, usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { useCatalog } from "../lib/useCatalog";

type Step = { key: string; time: string; title: string; text: string; to: string; cta: string; sample?: boolean };
const DONE = { content: 0.25, upload: 0.5, download: 0.8 } as const; // how far a first sync has come
let pinged = false; // the refresher cue plays once a visit

/** Study starts here. With no path chosen yet, choosing one comes first. */
export default function Home() {
  const { ready, user } = useAuth(); const path = usePath();
  if (path) return <Study cert={path} />;
  if (!ready || PREF_OK.path(user?.user_metadata?.path)) return <main className="page"><ListSkeleton rows={3} label="Opening your path" /></main>; // the account knows the path and is about to say so
  return <Navigate to="/paths" replace />;
}

/** Answers one question: what should I tap next? The app picks, and the other option stays one tap away. */
function Study({ cert }: { cert: Cert }) {
  const cat = useCatalog(); const { user, profile } = useAuth(); const look = useAvatar(); const sync = useSync(); const [switched, setSwitched] = useState(false);
  const next = cat.nextIn(cert); const deck = cat.refresher; const weak = cat.weakTags.map(tagLabel); const track = TRACKS.find(t => t.code === cert)!; const list = cat.track(cert); const signed = list.filter(s => s.reviewed_by).length;
  const refresher: Step | null = deck.length ? { key: "refresher", time: "2 minutes", title: "Refresh your weak spots", to: "/drill?mode=refresher", cta: "Start refresher",
    text: weak.length ? `${deck.length === 1 ? "One incident" : `${deck.length} incidents`} on ${weak.slice(0, 2).join(" and ")}.` : `${deck.length === 1 ? "One incident is" : `${deck.length} incidents are`} ready for review.` } : null;
  const incident: Step | null = next ? { key: "incident", time: "3 minutes", title: next.title, text: `${track.name}. ${KIND[next.kind].label}.`, to: `/drill?id=${encodeURIComponent(next.id)}`, cta: "Start incident", sample: !next.reviewed_by } : null;
  const [main, other] = refresher && (deck.length > 1 || !incident) ? [refresher, incident] : [incident, refresher];
  const first = !!user && !!sync.stage && sync.status === "syncing" && !sync.lastSync;
  const [mood, line]: [Mood, string] = sync.status === "offline" ? ["offline", "You are offline. Everything here still works."]
    : switched ? ["celebrating", `You are on ${track.name} now, with ${HOSTS[cert].name}. Your other progress is safe.`]
    : first ? ["focused", `${STAGES[sync.stage!]}. You can start now.`]
    : cat.ready && !main ? ["celebrating", "Nothing is due. Rest counts as studying too."] : ["idle", "A few minutes is enough for today."];
  useEffect(() => { if (cat.ready && deck.length && !pinged) { pinged = true; play("ready"); } }, [cat.ready, deck.length]);
  const change = (c: Cert) => { savePath(c); setSwitched(true); play("ready"); window.scrollTo({ top: 0 }); };

  return <main className="page lg:max-w-5xl">
    <div className="flex items-center gap-4"><Buddy key={cert} look={look} mood={mood} size={96} name="your character" />
      <div className="min-w-0"><h1 className="title break-words">{profile?.display_name ? `Hello, ${profile.display_name}` : "Ready when you are"}</h1><p role="status" className="mt-2">{line}</p>
        {first && <div aria-hidden className="mt-2 h-1.5 max-w-60 overflow-hidden rounded-full bg-line"><span className="progress rounded-full bg-primary" style={{ transform: `scaleX(${DONE[sync.stage!]})` }} /></div>}
        <Link className="link text-sm" to="/character">Edit character</Link></div></div>
    <div className="space-y-6 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-6">{!cat.ready ? <CardSkeleton /> : <section key={cert} aria-label="Next up" className="motion-step space-y-3">
          {main ? <div className="card space-y-4 border-primary p-5 md:p-6"><div className="flex items-start gap-3"><div className="min-w-0 flex-1 space-y-3"><p className="flex flex-wrap gap-2"><span className={`badge ${main.key === "refresher" ? "s-due" : "s-learn"}`}><Icon name="due" className="size-4" />Next up, {main.time}</span>{main.sample && <SampleBadge />}</p>
                <h2 className="font-display text-3xl font-bold leading-tight">{main.title}</h2></div><Character look={HOSTS[cert].look} mood="focused" size={72} /></div><p>{main.text}</p>
              <Link className="btn btn-primary action" to={main.to}>{main.cta}</Link></div>
            : <div className="card space-y-2 p-5"><h2 className="heading">Nothing due in {track.name}</h2><p>Your incidents are resting until their next review. Spacing them out is what makes them stick.</p><Link className="link" to="/menu">See all incidents</Link></div>}
          {other && <Link to={other.to} className="card press flex min-h-16 items-center gap-3 px-5 py-3"><span className="flex-1"><b className="block">{other.title}</b><span className="text-sm text-muted">{other.time}. {other.text}</span></span><Icon name="next" className="size-5 text-muted" /></Link>}</section>}
        {cat.ready && <section aria-labelledby="mis" className="space-y-3"><h2 id="mis" className="heading">Ideas to straighten out</h2>
          {weak.length ? <ul className="flex flex-wrap gap-2">{weak.slice(0, 6).map(t => <li key={t} className="badge s-miss max-w-full !whitespace-normal py-1.5 leading-tight"><Icon name="missed" className="size-4" />{t}</li>)}</ul> : <p className="text-muted">None right now. When an answer shows a mix-up, it appears here until you have it.</p>}</section>}
        {user ? <TelemetryChoice once /> : <p className="hidden text-muted lg:block"><Guest /></p>}</div>
      <div className="space-y-6"><section aria-labelledby="ready" className="space-y-3"><div className="flex items-center justify-between gap-3"><h2 id="ready" className="heading">Your paths</h2><Link className="link text-sm" to="/paths">Exam outlines</Link></div>
          {!cat.ready ? <TracksSkeleton /> : <ul className="card divide-y divide-line">{TRACKS.map(t => <li key={t.code} className="space-y-2 px-5 py-3"><div className="flex min-h-11 items-center justify-between gap-3"><Link to={`/menu?cert=${encodeURIComponent(t.code)}`} className="inline-flex min-h-11 items-center font-bold">{t.name}</Link>
              {t.code === cert ? <span className="badge s-ok"><Icon name="mastered" className="size-4" />Active</span> : <button className="btn btn-small" aria-label={`Switch to ${t.name}`} onClick={() => change(t.code as Cert)}>Switch</button>}</div><Readiness n={cat.stats[t.code]} /></li>)}</ul>}</section>
        {cat.ready && <ul className="card divide-y divide-line"><li className="flex items-start gap-3 px-5 py-4"><span className={signed ? "text-ok" : "text-info"}><Icon name={signed ? "mastered" : "flag"} /></span><p><b className="block">{signed} of {list.length} incidents signed off</b><span className="text-sm text-muted">{signed === list.length ? "A human reviewer has checked all of them." : `${signed ? "The rest" : "These"} are samples waiting for a human reviewer.`}</span>{profile && profile.role !== "learner" && <Link className="link text-sm" to="/admin">Open the Content Studio</Link>}</p></li>
          <li><Link to="/discuss" className="press flex min-h-16 items-center gap-3 px-5 py-3"><Icon name="notes" className="size-6 text-primary" /><span className="flex-1"><b className="block">Notes and discussion</b><span className="text-sm text-muted">Private notes, and questions from other learners.</span></span><Icon name="next" className="size-5 text-muted" /></Link></li></ul>}</div></div>
    {!user && <p className="text-muted lg:hidden"><Guest /></p>}
  </main>;
}
const Guest = () => <>You are practicing as a guest, so progress stays on this device. <Link className="font-bold text-primary underline underline-offset-4" to="/signup">Sign up</Link> or <Link className="font-bold text-primary underline underline-offset-4" to="/login">log in</Link> to keep it everywhere.</>;
