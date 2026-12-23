import { Link } from "react-router-dom";
import Character, { type Mood } from "../components/Character";
import Icon from "../components/Icon";
import Readiness from "../components/Readiness";
import { CardSkeleton, TracksSkeleton } from "../components/Skeleton";
import { useSync } from "../components/SyncPill";
import TelemetryChoice from "../components/TelemetryChoice";
import { KIND, tagLabel, TRACKS } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { useAvatar } from "../lib/avatar";
import { useCatalog } from "../lib/useCatalog";
import { useCert } from "../lib/useCert";

type Step = { key: string; time: string; title: string; text: string; to: string; cta: string };

/** Answers one question: what should I tap next? The app picks, and the other option stays one tap away. */
export default function Home() {
  const cat = useCatalog(); const { user, profile } = useAuth(); const [cert] = useCert(); const look = useAvatar(); const sync = useSync();
  const next = cat.nextIn(cert); const deck = cat.refresher; const weak = cat.weakTags.slice(0, 2).map(tagLabel);
  const refresher: Step | null = deck.length ? { key: "refresher", time: "2 minutes", title: "Refresh your weak spots", to: "/drill?mode=refresher", cta: "Start refresher",
    text: weak.length ? `${deck.length === 1 ? "One incident" : `${deck.length} incidents`} on ${weak.join(" and ")}.` : `${deck.length === 1 ? "One incident is" : `${deck.length} incidents are`} ready for review.` } : null;
  const incident: Step | null = next ? { key: "incident", time: "3 minutes", title: next.title, text: `${cert}. ${KIND[next.kind].label}.`, to: `/drill?id=${encodeURIComponent(next.id)}`, cta: "Start incident" } : null;
  const [main, other] = refresher && (deck.length > 1 || !incident) ? [refresher, incident] : [incident, refresher];
  const [mood, line]: [Mood, string] = sync.status === "offline" ? ["offline", "You are offline. Everything here still works."]
    : user && sync.stage === "download" && !sync.lastSync ? ["idle", "Bringing your progress to this device."]
    : cat.ready && !main ? ["celebrating", "Nothing is due. Rest counts as studying too."] : ["idle", "A few minutes is enough for today."];

  return <main className="page lg:max-w-5xl">
    <div className="flex items-center gap-4"><Link to="/character" aria-label="Edit your character" className="press rounded-full"><Character look={look} mood={mood} size={96} /></Link>
      <div className="min-w-0 space-y-2"><h1 className="title break-words">{profile?.display_name ? `Hello, ${profile.display_name}` : "Ready when you are"}</h1><p role="status">{line}</p></div></div>
    <div className="space-y-6 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-8 lg:space-y-0">
      {!cat.ready ? <CardSkeleton /> : <section aria-label="Next up" className="space-y-3">
        {main ? <div className="card space-y-4 border-cta p-5 md:p-6"><p className={`badge ${main.key === "refresher" ? "s-due" : "s-learn"}`}><Icon name="due" className="size-4" />Next up, {main.time}</p>
            <div className="space-y-1"><h2 className="font-display text-3xl font-bold leading-tight">{main.title}</h2><p>{main.text}</p></div>
            <Link className="btn btn-primary action" to={main.to}>{main.cta}</Link></div>
          : <div className="card space-y-2 p-5"><h2 className="heading">Nothing due in {cert}</h2><p>Your incidents are resting until their next review. Spacing them out is what makes them stick.</p><Link className="link" to="/menu">Try another track</Link></div>}
        {other && <Link to={other.to} className="card press flex min-h-16 items-center gap-3 px-5 py-3"><span className="flex-1"><b className="block">{other.title}</b><span className="text-sm text-muted">{other.time}. {other.text}</span></span><Icon name="next" className="size-5 text-muted" /></Link>}
        {user ? <TelemetryChoice once /> : <p className="hidden pt-3 text-muted lg:block"><Guest /></p>}</section>}
      <section aria-labelledby="ready" className="space-y-3"><h2 id="ready" className="heading">Your readiness</h2>
        {!cat.ready ? <TracksSkeleton /> : <ul className="card divide-y divide-line">{TRACKS.map(t => <li key={t.code}>
          <Link to={`/menu?cert=${encodeURIComponent(t.code)}`} className="block space-y-2 px-5 py-4"><b className="block">{t.name}</b><Readiness n={cat.stats[t.code]} /></Link></li>)}</ul>}</section></div>
    {!user && <p className="text-muted lg:hidden"><Guest /></p>}
  </main>;
}
const Guest = () => <>You are practicing as a guest, so progress stays on this device. <Link className="font-bold text-primary underline underline-offset-4" to="/auth">Sign in or create an account</Link> to keep it everywhere.</>;
