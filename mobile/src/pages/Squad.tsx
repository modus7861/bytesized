import * as Clipboard from "expo-clipboard";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { boardKey, circleKey, loadBoard, loadCircle, lookOf, newCode, pin, refreshSquad, seeCheers, sendCheer, unpin, useSquad } from "@bytesized/shared/app/social";
import { useShownPath } from "@bytesized/shared/app/tour";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { isCert } from "@bytesized/shared/prefs";
import { amount, daysLeft, PHRASES, questTitle, type Phrase, type Quest, type Row as Rank } from "@bytesized/shared/social";
import type { Cert } from "@bytesized/shared/types";
import CardForm, { type Said } from "~/parts/CardForm";
import Character, { HOSTS } from "~/parts/Character";
import { CertTabs, Word } from "~/parts/Controls";
import Screen, { Spot, useScroller } from "~/parts/Screen";
import { Signal } from "~/parts/Skeleton";
import { Badge, Notice } from "~/parts/Status";
import { platform } from "~/platform";
import { Bar, Btn, Field, go, Grid, H1, H2, Icon, Link, Page, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** Same height as a real row, so nothing moves when names arrive. */
const Waiting = ({ rows }: { rows: number }) => <V accessible={false} c="card">{Array.from({ length: rows }, (_, i) => <Row key={i} c={`min-h-[76px] gap-3 p-3 ${i ? "border-t border-line" : ""}`}><V c="skeleton size-6" /><V c="skeleton size-12 rounded-full" /><V c="flex-1 gap-2"><V c="skeleton h-4 w-1/2" /><V c="skeleton h-3 w-2/3" /></V></Row>)}</V>;

/** Quests, boards, cheers and a study circle. Guests can look. Taking part needs an account and a handle, never a real name. */
export default function Squad() { return <Screen at="/squad" top="main" bottom={false}><Body /></Screen>; }
function Body() {
  const { user, member } = useAuth(); const s = useSquad(); const path = useShownPath(); const { cert: asked } = useLocalSearchParams<{ cert?: string }>(); const cert: Cert = isCert(asked) ? asked as Cert : path ?? "CC"; const [weekly, setWeekly] = useState(true); const [said, setSaid] = useState<Said | null>(null); const [to, setTo] = useState<string | null>(null); const { list: scroller, y } = useScroller();
  const card = s.squad?.card ?? null; const board = s.lists[boardKey(cert, weekly)]?.rows; const circle = s.lists[circleKey(cert)]?.rows; const stuck = s.status === "offline" || s.status === "soon" || s.status === "error"; const uid = user?.id;
  useEffect(() => { void loadBoard(cert, weekly); if (uid && card) void loadCircle(cert); }, [cert, weekly, uid, card?.handle, s.at]); // eslint-disable-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => { void refreshSquad(); const t = setInterval(() => { if (platform.visible()) void refreshSquad(); }, 60_000); return () => clearInterval(t); }, []));
  const cheers = s.squad?.cheers ?? []; const [fresh] = useState(() => new Set<string>()); cheers.forEach(c => { if (!c.seen) fresh.add(`${c.from}${c.on}`); }); const unseen = cheers.some(c => !c.seen); useFocusEffect(useCallback(() => { if (unseen) { play("milestone"); void seeCheers(); } }, [unseen])); // a cheer counts as seen only once this page is open
  const tell = (r: Said) => { setSaid(r); if (r.ok) play("lock"); }; const cheer = async (h: string, p: Phrase) => { setTo(null); const r = await sendCheer(h, p); setSaid({ ok: r.ok, text: r.ok ? `"${PHRASES[p]}" sent to ${h}.` : r.text }); if (r.ok) play("correct"); };
  const me = board?.find(r => r.is_me); const others = (board ?? []).filter(r => r.place != null); const quests = (s.quests ?? []).filter(q => q.track_id === null || q.track_id === cert).sort((a, b) => Number(!a.track_id) - Number(!b.track_id));
  const line = (r: Rank, first: boolean, extra?: ReactNode) => <Line key={r.display_name ?? "me"} r={r} first={first} open={to === r.display_name} canCheer={!!card && !r.is_me && !!r.display_name} done={!!r.display_name && !!s.squad?.sent.includes(r.display_name)} onOpen={() => { play("tap"); setTo(to === r.display_name ? null : r.display_name); }} onSend={p => void cheer(r.display_name!, p)} extra={extra} />;
  return <Page wide c="gap-8" scroller={scroller} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }}><V c="gap-3"><H1>Your squad</H1><T>Study next to other learners. XP comes from right answers, cleared levels, Checkpoints and study days. Speed never counts.</T></V><CertTabs value={cert} onPick={c => { play("page"); router.setParams({ cert: c }); }} />
    {stuck && <Notice tone="info" icon={s.status === "offline" ? "offline" : "clock"}>{s.status === "offline" ? (s.at ? "You are offline, so this is the last copy you saw. Practice still counts and joins in when you reconnect." : "You are offline. Quests and boards load when you reconnect, and your practice still counts.") : s.status === "soon" ? "Quests and boards open after the next server update. Practice you finish now will count." : <>The boards did not load. <Word onPress={() => { void refreshSquad(true); void loadBoard(cert, weekly, true); }}>Try again</Word></>}</Notice>}
    {!stuck && !s.at && <Signal label="Tuning in to your squad" />}{said && <Notice key={said.text} tone={said.ok ? "ok" : "due"}>{said.text}</Notice>}
    <Spot id="quests" c="gap-3"><H2>This week's quests</H2>{quests.length ? <Grid cols={1} wide={2}>{quests.map(q => <QuestCard key={q.track_id ?? "all"} q={q} />)}</Grid> : stuck ? <V c="card min-h-[168px] justify-center p-5">The shared goals appear here once they load.</V> : <Grid cols={1} wide={2}>{[0, 1].map(i => <V key={i} accessible={false} c="card min-h-[168px] gap-4 p-4"><V c="skeleton h-5 w-3/4" /><V c="skeleton h-3 w-full" /><V c="skeleton h-3 w-1/2" /></V>)}</Grid>}
      <T c="text-sm text-muted">Every learner who is signed in adds to the total, without being named. Finish quests to unlock character frames. {user ? <Word onPress={() => go("/character")}>See your frames</Word> : ""}</T></Spot>
    <V c="gap-3"><V c="flex-row flex-wrap items-center justify-between gap-3"><H2>{nameOf(cert)} leaderboard</H2><Row accessibilityRole="radiogroup" accessibilityLabel="Period" c="gap-2">{([[true, "Weekly"], [false, "All-time"]] as const).map(([w, l]) => <Btn key={l} accessibilityRole="radio" accessibilityState={{ checked: weekly === w }} onPress={() => { setWeekly(w); play("tap"); }} c={`btn-small ${weekly === w ? "on" : ""}`}>{l}</Btn>)}</Row></V>
      <Mine me={me} signedIn={!!user} hasCard={!!card} shown={!!card?.show} weekly={weekly} />{!board && !stuck ? <Waiting rows={5} /> : others.length ? <V c="card overflow-hidden">{others.map((r, i) => line(r, !i))}</V> : <Row c="card min-h-[152px] gap-4 p-5"><Character look={HOSTS[cert].look} mood={stuck ? "offline" : "encouraging"} size={96} /><T c="flex-1">{stuck && !board ? "Nothing saved for this board yet." : weekly ? "Nobody is on this week's board yet. One session is enough to open it." : "This board is still empty. The first learner to join and practice opens it."}</T></Row>}
      <T c="text-sm text-muted">10 XP for a right answer, up to 40 a day. 50 for a level, 100 for a Checkpoint, 40 for a study day. Weeks start on Monday, 00:00 UTC.</T></V>
    {!member ? <V c="card gap-3 p-5"><H2>Take part</H2><T>You can look around as a guest. An account lets your practice count toward quests, and a handle puts you on the board if you want that.</T><Btn c="btn-primary w-full" to="/signup">Sign up</Btn><Btn c="w-full" to="/login?from=/squad">Log in</Btn></V> : user && <CardForm key={card?.handle ?? "new"} tell={tell} />}
    {card && <V c="card gap-3 p-5"><H2>Study cheers</H2>{cheers.length ? cheers.slice(0, 6).map(c => <Row key={`${c.from}${c.on}`} c="gap-3"><Character look={lookOf(c.avatar)} size={44} /><V c="flex-1"><T c="font-bold">{PHRASES[c.phrase]}</T><T numberOfLines={1} c="text-sm text-muted">From {c.from}</T></V>{fresh.has(`${c.from}${c.on}`) && <Badge tone="s-learn" c="self-center">New</Badge>}</Row>) : <T c="text-sm text-muted">No cheers yet. Send one from the board or your circle, and people can cheer you back.</T>}</V>}
    {card && <Circle rows={circle} cert={cert} line={line} code={card.code} tell={tell} waiting={!circle && !stuck} />}</Page>;
}
function QuestCard({ q }: { q: Quest }) {
  const left = daysLeft(q.ends_on); const done = q.completed;
  return <V c={`card min-h-[168px] grow justify-between gap-3 p-4 ${done ? "border-phosphor" : ""}`}><T accessibilityRole="header" c="font-display text-xl font-bold leading-tight">{questTitle(q)}</T><V accessibilityRole="progressbar" accessibilityLabel={questTitle(q)} accessibilityValue={{ min: 0, max: q.goal, now: Math.min(q.goal, q.progress) }} c="gap-2"><Bar value={q.progress / q.goal} tone={done ? "phosphor" : "signal"} c="h-3" />
    <Row c="justify-between gap-3 text-sm"><T c="font-bold tabular-nums">{q.progress} of {q.goal}</T>{done ? <Badge tone="s-ok" icon="mastered">Finished</Badge> : <T c="text-muted">{left} {left === 1 ? "day" : "days"} left</T>}</Row><T c="text-sm text-muted">{q.learners} {q.learners === 1 ? "learner" : "learners"} so far. {q.mine ? `You added ${amount(q.metric, q.mine)}.` : "Your first session joins you in."}</T></V></V>;
}
const xpOf = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ",")} XP`;
const score = (r: Rank) => `${r.levels_cleared} ${r.levels_cleared === 1 ? "level" : "levels"}, ${r.checkpoints_passed} ${r.checkpoints_passed === 1 ? "Checkpoint" : "Checkpoints"}`;
function Line({ r, first, open, canCheer, done, onOpen, onSend, extra }: { r: Rank; first: boolean; open: boolean; canCheer: boolean; done: boolean; onOpen: () => void; onSend: (p: Phrase) => void; extra?: ReactNode }) {
  return <V c={`p-3 ${first ? "" : "border-t border-line"} ${r.is_me ? "bg-tint" : ""}`}><Row c="min-h-[52px] gap-2">{r.place != null && <T accessibilityLabel={`Rank ${r.place}`} c="min-w-6 text-center font-display text-xl font-bold tabular-nums">{r.place}</T>}<Character look={lookOf(r.avatar_config)} size={46} /><V c="flex-1"><T c="font-bold">{r.display_name}{r.is_me && <T c="font-normal"> (you)</T>}</T><T c="text-sm font-bold tabular-nums">{xpOf(r.xp_or_mastery_score)}</T><T c="text-sm text-muted">{score(r)}</T></V>
      {canCheer && <Btn accessibilityState={{ expanded: open }} disabled={done} accessibilityLabel={done ? `${r.display_name} cheered today` : `Cheer ${r.display_name}`} onPress={onOpen} c={`btn-small min-w-11 ${open ? "on" : ""}`}><Icon name={done ? "mastered" : "cheer"} c="size-5" /></Btn>}</Row>
    {open && !done && <Reveal kind="fade" c="mt-3 flex-row flex-wrap gap-2">{(Object.keys(PHRASES) as Phrase[]).map(p => <Btn key={p} c="btn-small" onPress={() => onSend(p)}>{PHRASES[p]}</Btn>)}</Reveal>}{extra}</V>;
}
/** Always here and always the same height, whatever the learner has done so far. */
function Mine({ me, signedIn, hasCard, shown, weekly }: { me?: Rank; signedIn: boolean; hasCard: boolean; shown: boolean; weekly: boolean }) {
  const look = useAvatar(); const text = !signedIn ? "Log in to see where you stand." : me?.place != null ? score(me) : !hasCard ? "Pick a handle to join the board." : !shown ? "Only you can see this. You are off the board." : `No XP ${weekly ? "this week" : "here"} yet.`;
  return <Row accessibilityLabel="Your rank" c="card min-h-[84px] gap-4 border-primary p-4"><Character look={look} size={52} /><V c="flex-1"><T c="font-bold">Your rank</T><T c="text-sm text-muted">{text}</T></V><V c="items-end"><T c="font-display text-3xl font-bold leading-none tabular-nums">{me?.place != null ? `#${me.place}` : "–"}</T><T c="text-sm tabular-nums text-muted">{xpOf(me?.xp_or_mastery_score ?? 0)}</T></V></Row>;
}
function Circle({ rows, cert, line, code, tell, waiting }: { rows?: Rank[]; cert: Cert; line: (r: Rank, first: boolean, extra?: ReactNode) => ReactNode; code: string; tell: (r: Said) => void; waiting: boolean }) {
  const [key, setKey] = useState(""); const [busy, setBusy] = useState(false); const [sure, setSure] = useState(false); const friends = (rows ?? []).filter(r => !r.is_me); const pretty = `${code.slice(0, 5)}-${code.slice(5)}`;
  const add = async () => { if (!key.trim()) return; setBusy(true); const r = await pin(key); setBusy(false); if (r.ok) setKey(""); tell(r); }; const copy = async () => { try { await Clipboard.setStringAsync(pretty); tell({ ok: true, text: "Invite code copied." }); } catch { tell({ ok: false, text: `Copying is blocked here. Your code is ${pretty}.` }); } };
  return <V c="card gap-4 p-5"><V><H2>Study circle</H2><T c="text-sm text-muted">Up to 30 people, compared on {nameOf(cert)} this week. They are not told that you added them.</T></V>
    {waiting ? <Waiting rows={2} /> : friends.length ? <V>{(rows ?? []).map((r, i) => line(r, !i, !r.is_me && <Link accessibilityLabel={`Remove ${r.display_name}`} c="text-sm" onPress={() => { void unpin(r.display_name!).then(tell); }}>Remove</Link>))}</V> : <T c="text-sm">Nobody here yet. Add a classmate below.</T>}
    <V c="gap-1"><T c="text-sm font-bold">Handle or invite code</T><V c="flex-row gap-2"><V c="flex-1"><Field accessibilityLabel="Handle or invite code" value={key} maxLength={24} autoComplete="off" autoCapitalize="none" autoCorrect={false} spellCheck={false} returnKeyType="done" onSubmitEditing={() => void add()} onChangeText={setKey} /></V><Btn disabled={busy || !key.trim()} onPress={() => void add()}>Add</Btn></V></V>
    <V c="gap-2 border-t border-line pt-4"><T c="text-sm font-bold">Your invite code</T><T selectable c="font-mono text-lg">{pretty}</T><T c="text-sm text-muted">Works even while you are off the board. Share it only with people you study with.</T><V c="flex-row flex-wrap gap-2"><Btn c="btn-small" onPress={() => void copy()}>Copy code</Btn>{sure ? <><Btn c="btn-small btn-danger" onPress={() => { setSure(false); void newCode().then(tell); }}>Yes, replace it</Btn><Btn c="btn-small" onPress={() => setSure(false)}>Keep it</Btn></> : <Btn c="btn-small" onPress={() => setSure(true)}>Get a new code</Btn>}</V></V></V>;
}
