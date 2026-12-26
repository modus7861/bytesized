import { type FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { dueIds, health, newTrack, nextCheckpoint, termsMet, termStrength } from "../../shared/campaign";
import { lessonAt } from "../../shared/compose";
import { isCert } from "../../shared/prefs";
import { questTitle } from "../../shared/social";
import type { Cert } from "../../shared/types";
import Buddy from "../components/Buddy";
import { HOSTS, type Mood } from "../components/Character";
import ShareProgress from "../components/ShareProgress";
import Decay from "../components/Decay";
import Icon, { type IconName } from "../components/Icon";
import { CardSkeleton, ListSkeleton } from "../components/Skeleton";
import { Arc, Burst } from "../components/Status";
import { STAGES, useSync } from "../components/SyncPill";
import TelemetryChoice from "../components/TelemetryChoice";
import { nameOf, TRACKS } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { takeParty } from "../lib/onboarding";
import { useAvatar } from "../lib/prefs";
import { useShownPath } from "../lib/tour";
import { useSquad } from "../lib/social";
import { play } from "../lib/sound";
import { nextIncident, useStudy } from "../lib/study";
import { refresher, Resume } from "./Play";

let pinged = false; // the decay or refresher cue plays once a visit
/** Study starts here. With no path active, choosing one comes first. */
export default function Home() {
  const { ready, member, user } = useAuth(); const path = useShownPath(); const [waited, setWaited] = useState(false); useEffect(() => { const t = setTimeout(() => setWaited(true), 4000); return () => clearTimeout(t); }, []);
  if (path) return <Hub key={path} cert={path} />;
  if (!member) return <Navigate to="/" replace />; // nothing to study yet, so start at the intro
  if (!waited && (!ready || isCert(user?.user_metadata?.path))) return <main className="page"><ListSkeleton rows={3} label="Opening your path" /></main>; // the account knows the path and is about to say so
  return <Navigate to="/paths" replace />;
}

const Tile = ({ to, icon, title, text, tone = "text-primary" }: { to: string; icon: IconName; title: string; text: string; tone?: string }) => <Link to={to} onClick={() => play("page")} className="card press lift flex min-h-20 items-center gap-4 p-4"><Icon name={icon} className={`size-8 ${tone}`} /><span className="min-w-0 flex-1"><b className="block font-display text-lg leading-tight">{title}</b><span className="text-sm text-muted">{text}</span></span><Icon name="next" className="size-5 text-muted" /></Link>;

/** Answers one question: what should I do next? Everything else stays one tap away. */
function Hub({ cert }: { cert: Cert }) {
  const st = useStudy(cert); const { user, member, name } = useAuth(); const [party] = useState(takeParty); useEffect(() => { if (party) { const t = setTimeout(() => play("milestone"), 250); return () => clearTimeout(t); } }, [party]); const look = useAvatar(); const sync = useSync(); const { quests, squad } = useSquad(); const quest = quests?.find(q => q.track_id === cert); const cheers = squad?.cheers.filter(c => !c.seen).length ?? 0; const nav = useNavigate(); const [find, setFind] = useState(""); const k = st.campaigns[cert]; const t = st.tracks[cert] ?? newTrack(); const h = health(t); const level = k.levels[Math.min(k.total, t.cleared + 1) - 1]; const done = t.cleared >= k.total;
  const deck = st.ready ? refresher(st, cert, t, "count").length : 0; const incident = st.ready ? nextIncident(st, cert) : null; const due = dueIds(t).length; const gate = Math.min(k.total, nextCheckpoint(t)); const shaky = termsMet(t).filter(id => termStrength(t, id) === "shaky").flatMap(id => st.terms.get(id) ?? []).slice(0, 6); const paused = TRACKS.filter(x => x.code !== cert && st.tracks[x.code]);
  useEffect(() => { if (!st.ready || pinged) return; if (h.state !== "fresh") { pinged = true; play("decay"); } else if (deck > 1) { pinged = true; play("ready"); } }, [st.ready, deck, h.state]);
  const [mood, line]: [Mood, string] = party ? ["hyped", "You are in. Your first level is ready below."] : sync.status === "offline" ? ["offline", "No signal, no problem. Everything here still works."] : h.state === "exam" ? ["skeptical", "It has been a while. Let's see what stuck."] : h.state === "fading" ? ["encouraging", `Good to see you. ${h.left} ${h.left === 1 ? "day" : "days"} before this path needs an exam.`] : !!user && sync.stage && sync.status === "syncing" && !sync.lastSync ? ["focused", `${STAGES[sync.stage]}. You can start now.`]
    : done ? ["proud", "Every level cleared. Refreshers keep it that way."] : t.cleared === 0 ? ["idle", "First stop: level 1. It takes about six minutes."] : ["idle", "A few minutes is enough for today."];
  const next = h.state === "exam" ? { tag: "Due now, 6 minutes", title: "Retention Exam", text: `10 questions across your ${t.cleared} cleared levels. Pass with 7 and you keep all of them.`, to: "/play?mode=retention", cta: "Start the exam", icon: "gate" as IconName, tone: "s-miss" }
    : done ? { tag: "2 minutes", title: "Keep it fresh", text: deck ? `${deck} questions are ready.` : "Nothing is due. Browse the Almanac or replay a level.", to: deck ? "/play?mode=refresher" : "/map", cta: deck ? "Start refresher" : "Open the map", icon: "cards" as IconName, tone: "s-ok" }
    : { tag: `Level ${level.n}, 6 minutes`, title: level.checkpoint ? level.title : lessonAt(st.lib, level.ref)?.title ?? level.title, text: level.checkpoint ? `10 questions on levels ${level.n - 4} to ${level.n - 1}.` : `${level.title}${level.parts > 1 ? `, part ${level.part} of ${level.parts}` : ""}. A short lesson, then 8 questions.`, to: `/lesson/${level.n}`, cta: level.checkpoint ? "Open the Checkpoint" : "Open lesson", icon: "bolt" as IconName, tone: "s-learn" };
  const search = (e: FormEvent) => { e.preventDefault(); nav(`/almanac?q=${encodeURIComponent(find.trim())}`); };
  return <main className="page wide">{party && <span aria-hidden className="party"><Burst /><Burst /></span>}
    <section className="flex flex-col gap-5 md:flex-row md:items-center"><div className="flex flex-1 items-center gap-4"><Buddy look={look} mood={mood} act={!!user && !party && sync.stage && sync.status === "syncing" && !sync.lastSync ? "run" : undefined} size={104} name="your character" /><div className="min-w-0"><h1 className="title break-words !text-3xl md:!text-5xl">{name ? `Hello, ${name}` : "Ready when you are"}</h1><p role="status" className="mt-2">{line}</p></div></div>
      <div className="flex flex-wrap items-center gap-3">{st.days > 0 && <p className="badge s-due text-base"><Icon name="bolt" className="size-5" />{st.days} {st.days === 1 ? "day" : "days"} practiced</p>}<span data-tour="share"><ShareProgress cert={cert} className="btn btn-small" /></span></div></section>
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start"><div className="space-y-6">{!st.ready ? <CardSkeleton /> : <><Resume cert={cert} />
        <section data-tour="next" aria-label="Next up" className="card motion-step overflow-hidden border-primary"><div className="flex items-center gap-4 border-b border-line bg-raised px-5 py-3"><Arc value={t.cleared / k.total} size={56}><span className="text-sm font-bold">{Math.round((t.cleared / k.total) * 100)}%</span></Arc><div className="min-w-0 flex-1"><b className="block font-display text-xl">{nameOf(cert)}</b><span className="text-sm text-muted">{t.cleared} of {k.total} levels cleared</span></div><Link className="link text-sm" to="/map">Map</Link></div>
          <div className="space-y-4 p-5 md:p-6"><div className="flex items-start gap-4"><div className="min-w-0 flex-1 space-y-3"><p className={`badge ${next.tone}`}><Icon name={next.icon} className="size-4" />{next.tag}</p><h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">{next.title}</h2><p>{next.text}</p></div><Buddy look={HOSTS[cert].look} mood="curious" size={88} name={HOSTS[cert].name} /></div>
            <div className="flex flex-col gap-3 md:flex-row"><Link className="btn btn-primary action" to={next.to} onClick={() => play("page")}>{next.cta}</Link>{h.state !== "exam" && !done && !level.checkpoint && <Link className="btn action" to={`/lesson/${gate}`}><Icon name="skip" className="size-5" />Skip ahead at level {gate}</Link>}</div></div></section>
        <section aria-label="Shorter sessions" className="stagger grid gap-3 sm:grid-cols-2">{incident && <Tile to="/play?mode=incident" icon="log" title="3-minute incident" text={incident.title} />}
          {deck ? <Tile to="/play?mode=refresher" icon="cards" tone="text-due" title="2-minute refresher" text={due ? `${due} ${due === 1 ? "term is" : "terms are"} due` : `${deck} ${deck === 1 ? "question" : "questions"} to go over`} /> : <Tile to="/recall" icon="cards" title="Definition cards" text="Flip through terms and situations" />}</section>
        {!!shaky.length && <section aria-labelledby="weak" className="space-y-3"><h2 id="weak" className="heading">Shaky right now</h2><ul className="flex flex-wrap gap-2">{shaky.map(e => <li key={e.id}><Link to={`/almanac?term=${e.id}`} className="badge s-miss min-h-11 !whitespace-normal"><Icon name="missed" className="size-4" />{e.term}</Link></li>)}</ul></section>}{user && <TelemetryChoice once />}</>}</div>
      <aside className="space-y-6">{st.ready && <div data-tour="retention"><Decay t={t} action={false} /></div>}
        <section aria-labelledby="look" className="card space-y-4 p-5"><h2 id="look" className="heading">Look something up</h2><form role="search" onSubmit={search} className="flex gap-2"><input aria-label="Search the Almanac" className="field" placeholder="Port 443, phishing" value={find} onChange={e => setFind(e.target.value)} /><button aria-label="Search" className="btn px-3"><Icon name="search" /></button></form>
          <ul className="grid grid-cols-2 gap-2">{([["Ports", "/almanac?kind=protocol"], ["Attacks", "/almanac?kind=attack"], ["Situations", "/recall?list=situations"], ["Exam pointers", "/almanac?kind=pointers"]] as const).map(([l, to]) => <li key={l}><Link className="btn btn-small w-full" to={to}>{l}</Link></li>)}</ul></section>
        {!!paused.length && <section aria-labelledby="pz" className="card space-y-2 p-5"><h2 id="pz" className="heading">Paused</h2>{paused.map(x => <p key={x.code} className="flex items-center justify-between gap-2"><span>{x.name}, {st.tracks[x.code]!.cleared} levels</span>{health(st.tracks[x.code]!).state !== "fresh" && <span className="badge s-due"><Icon name="clock" className="size-4" />At risk</span>}</p>)}<Link className="link text-sm" to="/paths">Open the shelf</Link></section>}
        <Link to="/squad" onClick={() => play("page")} className="card press block space-y-2 p-5"><span className="flex items-center gap-3"><Icon name="squad" className="text-primary" /><b className="flex-1 font-display text-xl">Weekly quest</b>{cheers > 0 && <span className="badge s-learn">{cheers} new {cheers === 1 ? "cheer" : "cheers"}</span>}<Icon name="next" className="size-5 text-muted" /></span>
          <span className="block min-h-12 text-sm text-muted">{quest ? questTitle(quest) : "Reach a shared goal with other learners and see where you stand."}</span><span aria-hidden className="block h-2 overflow-hidden rounded-full bg-line"><span className={`progress rounded-full ${quest?.completed ? "bg-phosphor" : "bg-signal"}`} style={{ transform: `scaleX(${quest ? Math.min(1, quest.progress / quest.goal) : 0})` }} /></span><span className="block text-sm tabular-nums text-muted">{quest ? `${quest.progress} of ${quest.goal}${quest.completed ? ". Finished." : ""}` : "Open your squad"}</span></Link>
        <Link to="/discuss" className="card press flex min-h-16 items-center gap-3 px-5 py-3"><Icon name="notes" className="text-primary" /><span className="flex-1"><b className="block">Notes and discussion</b></span><Icon name="next" className="size-5 text-muted" /></Link>
        {!member && <p className="text-sm text-muted">You are practicing as a guest, so progress stays on this device. <Link className="font-bold text-primary underline underline-offset-4" to="/signup">Sign up</Link> or <Link className="font-bold text-primary underline underline-offset-4" to="/login">log in</Link> to keep it everywhere.</p>}</aside></div></main>;
}
