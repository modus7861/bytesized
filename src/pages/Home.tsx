import { Link } from "react-router-dom";
import TelemetryChoice from "../components/TelemetryChoice";
import { KIND_LABEL, TRACKS } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { useCert } from "../lib/useCert";
import { useCatalog } from "../lib/useCatalog";

/** What to do right now: today's incident, the refresher when one is due, and progress by track. */
export default function Home() {
  const cat = useCatalog(); const { user, profile } = useAuth(); const [cert] = useCert();
  const today = cat.daily(cert); const n = cat.refresher.length;
  return <main className="page">
    <h1 className="title">{profile?.display_name ? `Welcome back, ${profile.display_name}.` : "One incident. Three minutes."}</h1>
    {today && <section className="card p-4 space-y-3 rise" aria-labelledby="today">
      <p className="text-sm text-muted">Today's {cert} incident, {KIND_LABEL[today.kind].toLowerCase()}</p>
      <h2 id="today" className="font-display font-extrabold text-2xl leading-tight">{today.title}</h2><p>{today.payload.prompt}</p>
      <Link className="btn btn-primary w-full sm:w-auto" to={`/drill?id=${encodeURIComponent(today.id)}`}>Start incident</Link></section>}
    <section className="card p-4 space-y-3" aria-labelledby="refresher"><h2 id="refresher" className="heading">2-minute refresher</h2>
      {n ? <><p>{cat.weakTags.length ? <>Built from your weak spots: {cat.weakTags.slice(0, 3).map((t, i) => <span key={t}>{i > 0 && ", "}<b>{t.replaceAll("-", " ")}</b></span>)}.</> : `${n} ${n === 1 ? "incident is" : "incidents are"} due for review.`}</p>
        <Link className="btn w-full sm:w-auto" to="/drill?mode=refresher">Start refresher ({n})</Link></>
        : <p className="text-muted">Nothing due. Mistakes and older incidents come back here when it is time to review them.</p>}</section>
    <section aria-labelledby="progress"><h2 id="progress" className="heading mb-2">Your tracks</h2>
      <ul className="card divide-y divide-line">{TRACKS.map(t => { const st = cat.stats[t.code]; return <li key={t.code}>
        <Link to={`/menu?cert=${encodeURIComponent(t.code)}`} className="block p-4 space-y-2">
          <span className="flex items-baseline justify-between gap-3"><b>{t.name}</b><span className="text-sm text-muted whitespace-nowrap">{st.done} of {st.total}{st.due > 0 && `, ${st.due} due`}</span></span>
          <span aria-hidden className="block h-2 rounded-full bg-paper overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${st.total ? (100 * st.done) / st.total : 0}%`, background: t.color }} /></span></Link></li>; })}</ul></section>
    {user ? <TelemetryChoice once /> : <p>Practicing as a guest, so progress stays on this device. <Link className="underline font-bold" to="/auth">Sign in or create an account</Link> to sync it.</p>}
  </main>;
}
