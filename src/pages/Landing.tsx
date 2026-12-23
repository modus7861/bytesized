import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Buddy from "../components/Buddy";
import Character, { HOSTS, type Mood } from "../components/Character";
import Icon, { type IconName } from "../components/Icon";
import { TRACKS } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { arrival } from "../lib/supabase";

const LINES = ["22:14:03 login ok       ana   from 10.0.4.21", "22:14:40 login failed   root  from 203.0.113.9", "22:14:41 login failed   root  from 203.0.113.9", "22:14:42 login ok       root  from 203.0.113.9"];
/** A taste of the real thing. The same tap, the same feedback, no account. */
function Demo() {
  const [pick, setPick] = useState<number | null>(null); const right = pick === 3; const mood: Mood = pick === null ? "focused" : right ? "celebrating" : "encouraging";
  const say = pick === null ? "Four log lines. Which one worries you most?" : right ? "Yes. Two failures, then root gets in from the same address. That is a guess that worked." : pick === 0 ? "That one is routine: a known user on an internal address. Look for what follows the failures." : "Good eye, that is an attack in progress. One line is worse, though: the one where it works.";
  return <section aria-labelledby="demo" className="card p-5 md:p-6"><div className="flex items-center gap-4"><Buddy look={HOSTS["CYSA+"].look} mood={mood} size={96} name="Bantay" /><div className="min-w-0"><h2 id="demo" className="heading">Try one now</h2><p aria-live="polite">{say}</p></div></div>
    <ol aria-label="Sample log" className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line font-mono text-sm">{LINES.map((l, i) => <li key={l}><button aria-pressed={pick === i} onClick={() => { setPick(i); play("lock"); play(i === 3 ? "correct" : "miss"); }} className="sweep flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left"><span className="min-w-0 flex-1 break-words">{l}</span>
      {pick === i && <span className={`badge font-sans ${right ? "s-ok" : "s-due"}`}><Icon name={right ? "mastered" : "missed"} className="size-4" />{right ? "That's it" : "Look again"}</span>}</button></li>)}</ol></section>;
}
const Point = ({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) => <li className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tint text-primary"><Icon name={icon} /></span><div><h3 className="font-display text-xl font-bold">{title}</h3><p className="max-w-prose text-muted">{children}</p></div></li>;

/** The public intro. It says what the app is, shows it working, and is plain about what is not finished. */
export default function Landing() {
  const { user } = useAuth(); const path = usePath(); const going = user || path;
  if (arrival.fromEmail) return <Navigate to="/login" replace />; // a confirmation link that came back to the front page
  return <main className="motion-page">
    <section className="frame grid items-center gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:py-16"><div className="space-y-6"><h1 className="display">Security exams, three minutes at a time</h1>
        <p className="max-w-prose text-lg">Practice real security decisions on your phone: read the log, build the command, make the call. Free, and it works with no signal.</p>
        <div className="flex flex-col gap-3 sm:flex-row">{going ? <Link className="btn btn-primary action" to={path ? "/home" : "/paths"}>Continue studying</Link> : <Link className="btn btn-primary action" to="/signup">Sign up</Link>}<Link className="btn action" to="/paths">Explore paths</Link></div>
        {!going && <p>Have an account? <Link className="link" to="/login">Log in</Link></p>}</div>
      <div className="grid grid-cols-2 place-items-center gap-3">{TRACKS.map(t => <Buddy key={t.code} look={HOSTS[t.code].look} size={148} name={HOSTS[t.code].name} />)}</div></section>
    <div className="frame pb-12"><Demo /></div>
    <section className="border-y border-line bg-surface"><div className="frame space-y-6 py-12"><h2 className="title">How a session works</h2><ol className="grid gap-6 md:grid-cols-3">
        {([["1", "Three-minute incident", "One situation, one decision. You answer, then say how sure you are.", "idle"], ["2", "The reason, right away", "Your answer is marked in place, with the why and its NIST, OWASP or MITRE source.", "focused"], ["3", "Two-minute refresher", "Mistakes come back as a short deck, just before you would forget them.", "celebrating"]] as const).map(([n, t, d]) =>
          <li key={n} className="space-y-2"><span aria-hidden className="font-display text-5xl font-bold text-primary">{n}</span><h3 className="heading">{t}</h3><p className="text-muted">{d}</p></li>)}</ol></div></section>
    <section className="frame grid gap-8 py-12 md:grid-cols-[1fr_2fr]"><h2 className="title">Why it exists</h2><ul className="space-y-6">
        <Point icon="book" title="Exam prep costs too much">Vouchers are expensive enough. Practice here is free, with no lab to rent and no subscription.</Point>
        <Point icon="offline" title="Signal is not a given">Incidents, progress and notes live on your device first and sync when you are back online.</Point>
        <Point icon="flag" title="Dumps get people disqualified">Every incident is original and practices a skill. None of it is copied from a real exam.</Point></ul></section>
    <section className="border-y border-line bg-surface"><div className="frame grid gap-8 py-12 md:grid-cols-2"><div className="space-y-3"><Character look={HOSTS["SEC+"].look} mood="approved" size={96} /><h2 className="heading">Who checks the content</h2>
          <p>Incidents are drafted from public outlines and from NIST, OWASP and MITRE material. A human reviewer then checks the answer, the sources and the originality before signing one off.</p>
          <p className="notice s-info"><Icon name="flag" className="mt-0.5 size-5" /><span>The starter incidents have not been through that review yet. Each one says "Unreviewed sample" until it has.</span></p></div>
        <div className="space-y-3"><Character look={HOSTS.CC.look} mood="proud" size={96} /><h2 className="heading">Your data stays yours</h2><p>You can practice without an account. With one, your progress, weak spots and notes sync privately.</p>
          <p>Sharing results for the ByteSized study is a separate choice and starts off. If you say yes, it covers each result, your confidence, the time taken and your ratings. Never your notes.</p></div></div></section>
    <section className="frame space-y-6 py-12"><h2 className="title">Pick a path</h2><ul className="grid gap-3 sm:grid-cols-2">{TRACKS.map(t => <li key={t.code}><Link to={`/paths?cert=${encodeURIComponent(t.code)}`} className="card press flex h-full items-center gap-4 p-4"><Character look={HOSTS[t.code].look} size={72} /><span className="flex-1"><b className="block font-display text-xl">{t.name}</b><span className="text-sm text-muted">{t.blurb}</span></span><Icon name="next" className="size-5 text-muted" /></Link></li>)}</ul></section>
  </main>;
}
