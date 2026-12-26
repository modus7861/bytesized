import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { encodeAvatar } from "../../shared/avatar";
import { isCert } from "../../shared/prefs";
import { amount, daysLeft, FRAME_AT, handleProblem, PHRASES, questTitle, suggestHandle, type Phrase, type Quest, type Row } from "../../shared/social";
import type { Cert } from "../../shared/types";
import CertTabs from "../components/CertTabs";
import Character, { HOSTS } from "../components/Character";
import Icon from "../components/Icon";
import { Signal } from "../components/Skeleton";
import { Notice } from "../components/Status";
import { nameOf } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { useAvatar } from "../lib/prefs";
import { useShownPath } from "../lib/tour";
import { boardKey, circleKey, loadBoard, loadCircle, lookOf, newCode, pin, refreshSquad, saveCard, seeCheers, sendCheer, unpin, useSquad } from "../lib/social";
import { play } from "../lib/sound";

type Said = { ok: boolean; text: string };
const Bar = ({ c }: { c: string }) => <span className={`skeleton block ${c}`} />;
/** Same height as a real row, so nothing moves when names arrive. */
const Waiting = ({ rows }: { rows: number }) => <ul aria-hidden className="card divide-y divide-line">{Array.from({ length: rows }, (_, i) => <li key={i} className="flex min-h-[76px] items-center gap-3 p-3"><Bar c="size-6" /><Bar c="size-12 !rounded-full" /><span className="flex-1 space-y-2"><Bar c="h-4 w-1/2" /><Bar c="h-3 w-2/3" /></span></li>)}</ul>;

/** Quests, boards, cheers and a study circle. Guests can look. Taking part needs an account and a handle, never a real name. */
export default function Squad() {
  const { user, member } = useAuth(); const s = useSquad(); const path = useShownPath(); const [params, setParams] = useSearchParams(); const asked = params.get("cert"); const cert: Cert = isCert(asked) ? asked : path ?? "CC"; const [weekly, setWeekly] = useState(true); const [said, setSaid] = useState<Said | null>(null); const [to, setTo] = useState<string | null>(null);
  const card = s.squad?.card ?? null; const key = boardKey(cert, weekly); const board = s.lists[key]?.rows; const circle = s.lists[circleKey(cert)]?.rows; const stuck = s.status === "offline" || s.status === "soon" || s.status === "error"; const uid = user?.id;
  useEffect(() => { void loadBoard(cert, weekly); if (uid && card) void loadCircle(cert); }, [cert, weekly, uid, card?.handle, s.at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === "visible") void refreshSquad(); }, 60_000); return () => clearInterval(t); }, []);
  const cheers = s.squad?.cheers ?? []; const [fresh] = useState(() => new Set<string>()); cheers.forEach(c => { if (!c.seen) fresh.add(`${c.from}${c.on}`); }); const unseen = cheers.some(c => !c.seen); useEffect(() => { if (unseen) { play("milestone"); void seeCheers(); } }, [unseen]);
  const tell = (r: Said) => { setSaid(r); if (r.ok) play("lock"); };
  const cheer = async (h: string, p: Phrase) => { setTo(null); const r = await sendCheer(h, p); setSaid({ ok: r.ok, text: r.ok ? `"${PHRASES[p]}" sent to ${h}.` : r.text }); if (r.ok) play("correct"); };
  const me = board?.find(r => r.is_me); const others = (board ?? []).filter(r => r.place != null); const quests = (s.quests ?? []).filter(q => q.track_id === null || q.track_id === cert).sort((a, b) => Number(!a.track_id) - Number(!b.track_id));
  const line = (r: Row, extra?: ReactNode) => <Line key={r.display_name ?? "me"} r={r} open={to === r.display_name} canCheer={!!card && !r.is_me && !!r.display_name} done={!!r.display_name && !!s.squad?.sent.includes(r.display_name)} onOpen={() => { play("tap"); setTo(to === r.display_name ? null : r.display_name); }} onSend={p => void cheer(r.display_name!, p)} extra={extra} />;
  return <main className="page wide"><div className="space-y-3"><h1 className="title">Your squad</h1><p className="max-w-prose">Study next to other learners. XP comes from right answers, cleared levels, Checkpoints and study days. Speed never counts.</p></div>
    <CertTabs value={cert} onPick={c => { play("page"); setParams({ cert: c }, { replace: true }); }} />
    {stuck && <Notice tone="info" icon={s.status === "offline" ? "offline" : "clock"}>{s.status === "offline" ? (s.at ? "You are offline, so this is the last copy you saw. Practice still counts and joins in when you reconnect." : "You are offline. Quests and boards load when you reconnect, and your practice still counts.") : s.status === "soon" ? "Quests and boards open after the next server update. Practice you finish now will count." : <>The boards did not load. <button className="link !min-h-0" onClick={() => { void refreshSquad(true); void loadBoard(cert, weekly, true); }}>Try again</button></>}</Notice>}
    {!stuck && !s.at && <p role="status" className="motion-late"><Signal label="Tuning in to your squad" /></p>}<div aria-live="polite">{said && <Notice tone={said.ok ? "ok" : "due"}>{said.text}</Notice>}</div>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start"><div className="space-y-8">
      <section data-tour="quests" aria-labelledby="q" className="space-y-3"><h2 id="q" className="heading">This week's quests</h2>{quests.length ? <ul className="grid gap-3 sm:grid-cols-2">{quests.map(q => <li key={q.track_id ?? "all"}><QuestCard q={q} /></li>)}</ul> : stuck ? <p className="card flex min-h-[168px] items-center p-5">The shared goals appear here once they load.</p> : <div aria-hidden className="grid gap-3 sm:grid-cols-2">{[0, 1].map(i => <div key={i} className="card min-h-[168px] space-y-4 p-4"><Bar c="h-5 w-3/4" /><Bar c="h-3 w-full" /><Bar c="h-3 w-1/2" /></div>)}</div>}
        <p className="text-sm text-muted">Every learner who is signed in adds to the total, without being named. Finish quests to unlock character frames. {user ? <Link className="font-bold text-primary underline underline-offset-4" to="/character">See your frames</Link> : null}</p></section>
      <section aria-labelledby="b" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="b" className="heading">{nameOf(cert)} leaderboard</h2><div role="group" aria-label="Period" className="flex gap-2">{([[true, "Weekly"], [false, "All-time"]] as const).map(([w, l]) => <button key={l} aria-pressed={weekly === w} onClick={() => { setWeekly(w); play("tap"); }} className={`btn btn-small ${weekly === w ? "on" : ""}`}>{l}</button>)}</div></div>
        <Mine me={me} signedIn={!!user} hasCard={!!card} shown={!!card?.show} weekly={weekly} />
        {!board && !stuck ? <Waiting rows={5} /> : others.length ? <ol className="card overflow-hidden divide-y divide-line">{others.map(r => line(r))}</ol> : <div className="card flex min-h-[152px] items-center gap-4 p-5"><Character look={HOSTS[cert].look} mood={stuck ? "offline" : "encouraging"} size={96} /><p>{stuck && !board ? "Nothing saved for this board yet." : weekly ? "Nobody is on this week's board yet. One session is enough to open it." : "This board is still empty. The first learner to join and practice opens it."}</p></div>}
        <p className="text-sm text-muted">10 XP for a right answer, up to 40 a day. 50 for a level, 100 for a Checkpoint, 40 for a study day. Weeks start on Monday, 00:00 UTC.</p></section></div>
      <aside className="space-y-6">{!member ? <section className="card space-y-3 p-5"><h2 className="heading">Take part</h2><p>You can look around as a guest. An account lets your practice count toward quests, and a handle puts you on the board if you want that.</p><Link className="btn btn-primary w-full" to="/signup">Sign up</Link><Link className="btn w-full" to="/login" state={{ from: { pathname: "/squad" } }}>Log in</Link></section> : user && <CardForm key={card?.handle ?? "new"} tell={tell} />}
        {card && <section aria-labelledby="c" className="card space-y-3 p-5"><h2 id="c" className="heading">Study cheers</h2>{cheers.length ? <ul className="space-y-3">{cheers.slice(0, 6).map(c => <li key={`${c.from}${c.on}`} className="flex items-center gap-3"><Character look={lookOf(c.avatar)} size={44} /><span className="min-w-0 flex-1"><b className="block">{PHRASES[c.phrase]}</b><span className="block truncate text-sm text-muted">From {c.from}</span></span>{fresh.has(`${c.from}${c.on}`) && <span className="badge s-learn">New</span>}</li>)}</ul> : <p className="text-sm text-muted">No cheers yet. Send one from the board or your circle, and people can cheer you back.</p>}</section>}
        {card && <Circle rows={circle} cert={cert} line={line} code={card.code} tell={tell} waiting={!circle && !stuck} />}</aside></div></main>;
}

export function QuestCard({ q }: { q: Quest }) {
  const left = daysLeft(q.ends_on); const done = q.completed; const pct = Math.min(1, q.progress / q.goal);
  return <div className={`card flex h-full min-h-[168px] flex-col gap-3 p-4 ${done ? "border-phosphor" : ""}`}><h3 className="font-display text-xl font-bold leading-tight">{questTitle(q)}</h3>
    <div className="mt-auto space-y-2"><div role="progressbar" aria-label={questTitle(q)} aria-valuemin={0} aria-valuemax={q.goal} aria-valuenow={Math.min(q.goal, q.progress)} className="h-3 overflow-hidden rounded-full bg-line"><span className={`progress rounded-full ${done ? "bg-phosphor" : "bg-signal"}`} style={{ transform: `scaleX(${pct})` }} /></div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm"><b className="tabular-nums">{q.progress} of {q.goal}</b>{done ? <span className="badge s-ok"><Icon name="mastered" className="size-4" />Finished</span> : <span className="text-muted">{left} {left === 1 ? "day" : "days"} left</span>}</p>
      <p className="text-sm text-muted">{q.learners} {q.learners === 1 ? "learner" : "learners"} so far. {q.mine ? `You added ${amount(q.metric, q.mine)}.` : "Your first session joins you in."}</p></div></div>;
}
const Score = ({ r }: { r: Row }) => <span className="block text-sm text-muted">{r.levels_cleared} {r.levels_cleared === 1 ? "level" : "levels"}, {r.checkpoints_passed} {r.checkpoints_passed === 1 ? "Checkpoint" : "Checkpoints"}</span>;
function Line({ r, open, canCheer, done, onOpen, onSend, extra }: { r: Row; open: boolean; canCheer: boolean; done: boolean; onOpen: () => void; onSend: (p: Phrase) => void; extra?: ReactNode }) {
  const xp = `${r.xp_or_mastery_score.toLocaleString("en-US")} XP`;
  return <li className={`p-3 ${r.is_me ? "bg-tint" : ""}`}><div className="flex min-h-[52px] items-center gap-2 sm:gap-3">{r.place != null && <b className="min-w-6 shrink-0 text-center font-display text-xl tabular-nums"><span className="sr-only">Rank </span>{r.place}</b>}<Character look={lookOf(r.avatar_config)} size={46} />
      <span className="min-w-0 flex-1"><b className="block [overflow-wrap:anywhere]">{r.display_name}{r.is_me && <span className="font-normal"> (you)</span>}</b><b className="block text-sm tabular-nums sm:hidden">{xp}</b><Score r={r} /></span><b className="hidden shrink-0 tabular-nums sm:block">{xp}</b>
      {canCheer && <button aria-expanded={open} disabled={done} aria-label={done ? `${r.display_name} cheered today` : `Cheer ${r.display_name}`} onClick={onOpen} className={`btn btn-small min-w-11 ${open ? "on" : ""}`}><Icon name={done ? "mastered" : "cheer"} className="size-5" /></button>}</div>
    {open && !done && <div role="group" aria-label={`Cheers for ${r.display_name}`} className="motion-reveal mt-3 flex flex-wrap gap-2">{(Object.keys(PHRASES) as Phrase[]).map(p => <button key={p} className="btn btn-small" onClick={() => onSend(p)}>{PHRASES[p]}</button>)}</div>}{extra}</li>;
}
/** Always here and always the same height, whatever the learner has done so far. */
function Mine({ me, signedIn, hasCard, shown, weekly }: { me?: Row; signedIn: boolean; hasCard: boolean; shown: boolean; weekly: boolean }) {
  const look = useAvatar(); const text = !signedIn ? "Log in to see where you stand." : me?.place != null ? <Score r={me} /> : !hasCard ? "Pick a handle to join the board." : !shown ? "Only you can see this. You are off the board." : `No XP ${weekly ? "this week" : "here"} yet.`;
  return <section aria-label="Your rank" className="card flex min-h-[84px] items-center gap-4 border-primary p-4"><Character look={look} size={52} /><div className="min-w-0 flex-1"><h3 className="font-bold">Your rank</h3><div className="text-sm text-muted">{text}</div></div><div className="text-right"><b className="block font-display text-3xl leading-none tabular-nums">{me?.place != null ? `#${me.place}` : "–"}</b><span className="text-sm tabular-nums text-muted">{(me?.xp_or_mastery_score ?? 0).toLocaleString("en-US")} XP</span></div></section>;
}

const Toggle = ({ on, set, title, text }: { on: boolean; set: (v: boolean) => void; title: string; text: string }) => <label className="flex min-h-12 cursor-pointer items-start gap-3"><input type="checkbox" role="switch" checked={on} onChange={e => { set(e.target.checked); play("tap"); }} className="mt-0.5 size-6 shrink-0 accent-primary" /><span><b className="block">{title}</b><span className="text-sm text-muted">{text}</span></span></label>;
/** The public side of an account. Used here and on the Account page. */
export function CardForm({ tell }: { tell: (r: Said) => void }) {
  const s = useSquad(); const look = useAvatar(); const card = s.squad?.card ?? null; const [handle, setHandle] = useState(() => card?.handle ?? suggestHandle()); const [show, setShow] = useState(card?.show ?? false); const [cheers, setCheers] = useState(card?.cheers ?? true); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const seen = useRef(card);
  useEffect(() => { if (card && seen.current !== card) { seen.current = card; setHandle(card.handle); setShow(card.show); setCheers(card.cheers); } }, [card]);
  const save = async (e: FormEvent) => { e.preventDefault(); const bad = handleProblem(handle); setErr(bad ?? ""); if (bad) return; setBusy(true); const r = await saveCard({ handle, show, cheers, avatar: encodeAvatar(look) }); setBusy(false); if (r.ok) tell({ ok: true, text: show ? `Saved. You appear on boards as ${handle.trim()}.` : "Saved. You are off the boards." }); else setErr(r.text); };
  return <section aria-labelledby="card" className="card space-y-4 p-5"><div><h2 id="card" className="heading">{card ? "How others see you" : "Join the board"}</h2><p className="text-sm text-muted">Others see your handle, character and scores. Never your name or email.</p></div>
    {card?.hidden && <Notice tone="due">A moderator has hidden this card. Choose a different handle and ask for a review.</Notice>}
    <form onSubmit={save} className="space-y-4" noValidate><div><label htmlFor="handle" className="mb-1 block text-sm font-bold">Handle</label><div className="flex gap-2"><input id="handle" className="field min-w-0" value={handle} maxLength={20} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-invalid={!!err} aria-describedby="handle-e" onChange={e => { setHandle(e.target.value); setErr(""); }} /><button type="button" className="btn btn-small min-h-12" onClick={() => { setHandle(suggestHandle()); setErr(""); play("tap"); }}>Suggest</button></div>
        <p id="handle-e" role={err ? "alert" : undefined} className={`mt-1 text-sm ${err ? "text-miss" : "text-muted"}`}>{err || "Leave your real name out of it."}</p></div>
      <Toggle on={show} set={setShow} title="Show me on leaderboards" text="Off until you turn it on. You can leave at any time." /><Toggle on={cheers} set={setCheers} title="Receive study cheers" text="Preset phrases only, one a day from each person." />
      <button disabled={busy} className="btn btn-primary w-full">{busy ? "Saving" : card ? "Save" : "Save handle"}</button></form></section>;
}
function Circle({ rows, cert, line, code, tell, waiting }: { rows?: Row[]; cert: Cert; line: (r: Row, extra?: ReactNode) => ReactNode; code: string; tell: (r: Said) => void; waiting: boolean }) {
  const [key, setKey] = useState(""); const [busy, setBusy] = useState(false); const [sure, setSure] = useState(false); const friends = (rows ?? []).filter(r => !r.is_me); const pretty = `${code.slice(0, 5)}-${code.slice(5)}`;
  const add = async (e: FormEvent) => { e.preventDefault(); if (!key.trim()) return; setBusy(true); const r = await pin(key); setBusy(false); if (r.ok) setKey(""); tell(r); };
  const copy = async () => { try { await navigator.clipboard.writeText(pretty); tell({ ok: true, text: "Invite code copied." }); } catch { tell({ ok: false, text: `Copying is blocked here. Your code is ${pretty}.` }); } };
  return <section aria-labelledby="ci" className="card space-y-4 p-5"><div><h2 id="ci" className="heading">Study circle</h2><p className="text-sm text-muted">Up to 30 people, compared on {nameOf(cert)} this week. They are not told that you added them.</p></div>
    {waiting ? <Waiting rows={2} /> : friends.length ? <ol className="-mx-2 divide-y divide-line">{(rows ?? []).map(r => line(r, !r.is_me && <button className="link text-sm" onClick={async () => tell(await unpin(r.display_name!))}>Remove<span className="sr-only"> {r.display_name}</span></button>))}</ol> : <p className="text-sm">Nobody here yet. Add a classmate below.</p>}
    <form onSubmit={add}><label htmlFor="pin" className="mb-1 block text-sm font-bold">Handle or invite code</label><div className="flex gap-2"><input id="pin" className="field min-w-0" value={key} maxLength={24} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={e => setKey(e.target.value)} /><button disabled={busy || !key.trim()} className="btn">Add</button></div></form>
    <div className="space-y-2 border-t border-line pt-4"><p className="text-sm"><b className="block">Your invite code</b><span className="font-mono text-lg">{pretty}</span></p><p className="text-sm text-muted">Works even while you are off the board. Share it only with people you study with.</p><div className="flex flex-wrap gap-2"><button className="btn btn-small" onClick={copy}>Copy code</button>{sure ? <><button className="btn btn-small btn-danger" onClick={async () => { setSure(false); tell(await newCode()); }}>Yes, replace it</button><button className="btn btn-small" onClick={() => setSure(false)}>Keep it</button></> : <button className="btn btn-small" onClick={() => setSure(true)}>Get a new code</button>}</div></div></section>;
}
