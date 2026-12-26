import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Buddy from "../components/Buddy";
import Character, { HOSTS, type Mood } from "../components/Character";
import Icon, { type IconName } from "../components/Icon";
import { TRACKS } from "../data/tracks";
import { LandingSkeleton } from "../components/Skeleton";
import { useAuth } from "../lib/auth";
import { entryFor, usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { arrival } from "../lib/supabase";

const LINES = ["22:14:03 login ok       ana   from 10.0.4.21", "22:14:40 login failed   root  from 203.0.113.9", "22:14:41 login failed   root  from 203.0.113.9", "22:14:42 login ok       root  from 203.0.113.9"];
/** A taste of the real thing. The same tap, the same feedback, no account. */
function Demo() {
  const [pick, setPick] = useState<number | null>(null); const right = pick === 3; const mood: Mood = pick === null ? "focused" : right ? "hyped" : "encouraging";
  const say = pick === null ? "Four log lines. Which one worries you most?" : right ? "Yes. Two failures, then root gets in from the same address. That is a guess that worked." : pick === 0 ? "That one is routine: a known user on an internal address. Look for what follows the failures." : "Good eye, that is an attack in progress. One line is worse, though: the one where it works.";
  return <section aria-labelledby="demo" className="card p-5 md:p-6"><div className="flex items-center gap-4"><Buddy look={HOSTS["CYSA+"].look} mood={mood} size={96} name={HOSTS["CYSA+"].name} /><div className="min-w-0"><h2 id="demo" className="heading">Try one now</h2><p aria-live="polite">{say}</p></div></div>
    <ol aria-label="Sample log" className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line font-mono text-sm">{LINES.map((l, i) => <li key={l}><button aria-pressed={pick === i} onClick={() => { setPick(i); play("lock"); play(i === 3 ? "correct" : "miss", 2); }} className="sweep flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left"><span className="min-w-0 flex-1 break-words">{l}</span>
      {pick === i && <span className={`badge font-sans ${right ? "s-ok" : "s-due"}`}><Icon name={right ? "mastered" : "missed"} className="size-4" />{right ? "That's it" : "Look again"}</span>}</button></li>)}</ol></section>;
}
const Point = ({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) => <li className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tint text-primary"><Icon name={icon} /></span><div><h3 className="font-display text-xl font-bold">{title}</h3><p className="max-w-prose text-muted">{children}</p></div></li>;

const SHORT: [IconName, string, string, string][] = [["log", "3 minutes", "Incidents", "A small case from a real shift. Read the evidence, decide what it shows, and see why the other answers fail."], ["cards", "2 minutes", "Refreshers", "A quick round on the ideas you mixed up, mostly the myths behind common wrong answers."], ["offline", "Any time", "No signal needed", "Lessons, questions and your progress are saved on your device. They sync when you reconnect."]];
const DEAL: [IconName, string, string][] = [["book", "60 to 90 levels per exam", "Every level opens with a short lesson: the mental model, how it flows, the usual trap and one worked example. Two minutes, then you practice."], ["bolt", "Eight kinds of question", "Mark log lines, build commands, order steps, match pairs, fill in values, and more."], ["gate", "Checkpoints you can skip to", "Every fifth level is a Checkpoint. Pass it early and the levels before it are credited."], ["clock", "Memory that stays honest", "Leave a path too long and a short Retention Exam checks what stuck. You can lose one Checkpoint, never everything."]];
/** The public intro. It says what the app is, shows it working, and is plain about what is not finished. */
export default function Landing() {
  const { ready, member, user } = useAuth(); const path = usePath();
  if (arrival.fromEmail) return <Navigate to="/login" replace />; // a confirmation link that came back to the front page
  if (member) { const to = entryFor(member, ready, user); return to ? <Navigate to={to} replace /> : <LandingSkeleton />; } // the intro is for guests only
  return <main className="motion-page">
    <section className="frame grid items-center gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:py-20"><div className="stagger space-y-6"><h1 className="display">Pass the exam. Keep the skill.</h1>
        <p className="max-w-prose text-lg">Pick one security certification and climb its map, one short level at a time. Read the log, build the command, make the call. Free, and it works with no signal.</p>
        <div className="flex flex-col gap-3 sm:flex-row"><Link className="btn btn-primary action" to="/signup">Sign up free</Link><Link className="btn action" to="/login">Log in</Link></div>
        <p>{path ? <>This device already has progress. <Link className="link" to="/home">Continue on this device</Link></> : <>Just looking? <Link className="link" to="/paths">See the exam paths</Link></>}</p></div>
      <div className="stagger grid grid-cols-2 place-items-center gap-4 pt-6">{TRACKS.map(t => <Buddy key={t.code} look={HOSTS[t.code].look} size={148} name={HOSTS[t.code].name} />)}</div></section>
    <div className="frame pb-14"><Demo /></div>
    <section className="border-t border-line bg-surface"><div className="frame space-y-6 py-14"><h2 className="title">Study that fits a short break</h2><ul className="grid gap-3 md:grid-cols-3">{SHORT.map(([i, time, t, d]) => <li key={t} className="card space-y-3 bg-canvas p-5"><span className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-tint text-primary"><Icon name={i} /></span><b className="font-display text-2xl">{time}</b></span><h3 className="font-display text-xl font-bold">{t}</h3><p className="text-muted">{d}</p></li>)}</ul></div></section>
    <section className="border-y border-line bg-surface"><div className="frame space-y-8 py-14"><h2 className="title">How a campaign works</h2><ul className="grid gap-x-10 gap-y-8 md:grid-cols-2">{DEAL.map(([i, t, d]) => <Point key={t} icon={i} title={t}>{d}</Point>)}</ul></div></section>
    <section className="frame space-y-6 py-14"><h2 className="title">Four certifications, one at a time</h2><ul className="grid gap-3 sm:grid-cols-2">{TRACKS.map(t => <li key={t.code}><Link to={`/paths?cert=${encodeURIComponent(t.code)}`} onClick={() => play("page")} className="card press lift flex h-full items-center gap-4 p-4"><Character look={HOSTS[t.code].look} size={80} /><span className="flex-1"><b className="block font-display text-2xl">{t.name}</b><span className="text-muted">{t.blurb}</span></span><Icon name="next" className="size-5 text-muted" /></Link></li>)}</ul></section>
    <section className="border-t border-line bg-surface"><div className="frame grid gap-10 py-14 md:grid-cols-2"><div className="space-y-3"><h2 className="heading">Who checks the content</h2><p>Lessons and questions are written from the public exam outlines and from NIST, OWASP and MITRE material. A human reviewer then checks the answer, the sources and the originality. None of it is copied from a real exam.</p>
          <p className="notice s-info"><Icon name="flag" className="mt-0.5 size-5" /><span>That review has not started yet. Until someone signs an item off, it says "Unreviewed draft".</span></p></div>
        <div className="space-y-3"><h2 className="heading">Your data stays yours</h2><p>Your progress and notes sync privately to your account. Nobody else can see them.</p><p>Sharing results for the ByteSized study is a separate choice and starts off. It never includes your notes.</p></div></div></section>
  </main>;
}
