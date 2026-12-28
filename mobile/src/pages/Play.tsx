import { Redirect, type Href, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { getRun, useRuns } from "@bytesized/shared/app/drafts";
import { useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { modeOf, RUN_NAME, summary, useSession, type Asked, type End } from "@bytesized/shared/app/session";
import { useStreak } from "@bytesized/shared/app/streak";
import { useStudy } from "@bytesized/shared/app/study";
import { FINISH } from "@bytesized/shared/art/finish";
import { newTrack } from "@bytesized/shared/campaign";
import { runKey, whereAt, type Mode, type Result } from "@bytesized/shared/draft";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import { HOSTS } from "~/parts/Character";
import { canDeal, Missing } from "~/parts/Downloads";
import Finish from "~/parts/Finish";
import Player from "~/parts/Player";
import Screen, { SoundToggle } from "~/parts/Screen";
import ShareProgress from "~/parts/ShareProgress";
import { DrillSkeleton } from "~/parts/Skeleton";
import { Arc, Badge, Burst } from "~/parts/Status";
import { Btn, go, H1, H2, Icon, type IconName, Page, Press, Reveal, Row, T, V } from "~/ui/kit";
import { play, voice } from "~/ui/sound";

/** A new link means a new session, even when the page stays the same. */
export default function Play() { const p = useLocalSearchParams<{ mode?: string; n?: string; ids?: string; resume?: string; at?: string }>(); const path = usePath(); const asked: Asked = { mode: p.mode ?? null, n: Number(p.n ?? 0), ids: p.ids ?? "", resume: !!p.resume }; return <Screen at="/play">{path ? <Gate key={`${path}${JSON.stringify(p)}`} cert={path} asked={asked} /> : <Redirect href="/paths" />}</Screen>; }
/** Leaves for a page. Another go at the same activity gets its own stamp, so it starts fresh. */
const leave = (to: string) => go(to.startsWith("/play") ? `${to}&at=${Date.now()}` : to, to.startsWith("/play") || to.startsWith("/lesson") ? "replace" : "navigate");

/** Lets a session start once its questions are on the phone. One that was already dealt carries its questions with it. */
function Gate({ cert, asked }: { cert: Cert; asked: Asked }) {
  const st = useStudy(cert); useRuns(cert); const mode = modeOf(asked); const [open, setOpen] = useState(false); const dealt = !!getRun(runKey(cert, mode, asked.n)); const can = useMemo(() => open || dealt || (st.ready && canDeal(st, cert, mode, asked.n, st.tracks[cert] ?? newTrack())), [open, dealt, st.ready, st.lib]); // eslint-disable-line react-hooks/exhaustive-deps
  if (can && st.ready && !open) setOpen(true); if (!st.ready) return <Page><DrillSkeleton mode={mode} n={asked.n} /></Page>; if (!can) return <><Close to="/home" /><Missing cert={cert} n={asked.n || undefined} what={asked.n ? `level ${asked.n}` : RUN_NAME[mode] === "incident" ? "this incident" : `the ${RUN_NAME[mode]}`} /></>; return <Session cert={cert} asked={asked} />;
}
const Close = ({ to }: { to: string }) => <Press accessibilityLabel="Close. Your place is saved" c="size-12 items-center justify-center rounded-lg" onPress={() => { play("page"); leave(to); }}><Icon name="close" /></Press>;
function Session({ cert, asked }: { cert: Cert; asked: Asked }) {
  const st = useStudy(cert); const { n } = asked; const { mode, total, run: d, questions: q, results, i, streak, end, back, other, away, over, exit, canRestart, keep, next, resume, restart } = useSession(cert, st, asked, { play, top: () => {} }); const guide = HOSTS[cert];
  if (away) return <Redirect href={away as Href} />;
  if (other) return <><Close to={exit} /><Page><Buddy look={guide.look} mood="curious" size={120} name={guide.name} /><H1>Resume where you left off?</H1><T>You have an unfinished {RUN_NAME[mode]}: question {whereAt(other)} of {other.questions.length}. Starting a new one replaces it.</T><V c="gap-3"><Btn c="btn-primary action" onPress={resume}>Resume</Btn><Btn c="action" onPress={restart}>Start new</Btn></V></Page></>;
  if (!q) return <Page><DrillSkeleton mode={mode} n={n} /></Page>;
  if (!q.length) return <Page><Buddy look={guide.look} mood="relieved" size={120} name={guide.name} /><H1>Nothing to go over</H1><T>The refresher fills up when a term trips you up or comes due for review.</T><Btn c="btn-primary action" onPress={() => go("/home", "navigate")}>Back to Home</Btn></Page>;
  if (over || !d) return <Summary cert={cert} mode={mode} n={n} results={results} end={end} total={total} />;
  return <><V c="border-b border-line bg-surface"><Row c="w-full self-center gap-3 px-2 py-1.5" style={{ maxWidth: 768 }}><Close to={exit} />
      <Row accessibilityRole="progressbar" accessibilityLabel="Session progress" accessibilityValue={{ min: 0, max: q.length, now: i }} c="flex-1 gap-1">{q.map((x, j) => <V key={`${x.id}${j}`} c={`h-2 flex-1 rounded-full ${j >= i ? "bg-line" : results[j]?.ok === false ? "bg-coral" : "bg-phosphor"}`} />)}</Row>
      {streak >= 2 && <Reveal key={streak} kind="settle"><Badge tone="s-due" icon="bolt" c="self-center">{`${streak} in a row`}</Badge></Reveal>}<T c="text-sm tabular-nums text-muted">{i + 1} of {q.length}</T><SoundToggle /></Row></V>
    {back && <Reveal c="w-full self-center" style={{ maxWidth: 768 }}><Row accessibilityLiveRegion="polite" c="gap-3 px-4 pt-3 text-sm"><Icon name="mastered" c="size-5 text-ok" /><T c="flex-1">Picked up where you left off.</T>{canRestart && <Btn c="btn-small" onPress={restart}>Start over</Btn>}</Row></Reveal>}
    <View key={`${d.id}-${i}`} style={{ flex: 1 }}><Player s={q[i]} seed={d.seed} mode={mode} streak={streak} last={i + 1 === q.length} cur={d.cur} onCur={(c, soon) => keep(d.id, i, c, soon)} onNext={next} /></View></>;
}
/** Counts up to a number once the character has landed. */
function useCount(to: number, wait: number) { const [n, set] = useState(0); useEffect(() => { let i = 0; let t = setTimeout(function step() { set(Math.round((to * ++i) / 12)); if (i < 12) t = setTimeout(step, 45); }, wait); return () => clearTimeout(t); }, [to, wait]); return n; }
const Cell = ({ icon, v, l }: { icon: IconName; v: string; l: string }) => <V c="card grow items-center p-3"><Row c="gap-1.5"><Icon name={icon} c="size-5 text-due" /><T c="font-display text-2xl font-bold tabular-nums">{v}</T></Row><T c="text-sm text-muted">{l}</T></V>;
function Xp({ xp, wait }: { xp: number; wait: number }) { return <Cell icon="bolt" v={`+${useCount(xp, wait)}`} l="XP" />; }
function Tally({ right, of, xp, wait }: { right: number; of: number; xp: number; wait: number }) {
  const { streak, line } = useStreak(); return <><V c="w-full flex-row gap-2" style={{ maxWidth: 448 }}><Cell icon="mastered" v={`${right}/${of}`} l="right" />{xp > 0 && <Xp xp={xp} wait={wait} />}<Cell icon="flame" v={String(streak.now)} l={streak.now === 1 ? "day streak" : "days in a row"} /></V><T c="text-center text-sm text-muted">{line}</T></>;
}
function Summary({ cert, mode, n, results, end, total }: { cert: Cert; mode: Mode; n: number; results: Result[]; end: End | null; total: number }) {
  const { terms } = useStudy(cert); const mine = useAvatar(); const { right, of, good, title, text, mood, act, finish, to, cta, missed: ids } = summary(mode, n, results, end, total); const missed = ids.flatMap(id => terms.get(id) ?? []).slice(0, 6); useEffect(() => { if (!good || finish) return; const t = setTimeout(() => voice(mine.kind), 1300); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, after the fanfare
  const open = (where: string) => { play("page"); leave(where); };
  return <><Page><V c="items-center gap-5">{finish ? <Finish look={mine} mood={mood} how={finish.how} sign={finish.sign} cue={finish.cue} /> : <View>{good && <Burst />}<Arc value={right / of} size={196} tone={good ? "phosphor" : "amber"}><Buddy look={mine} mood={mood} act={act} size={140} name="your character" /></Arc></View>}<Reveal c="items-center gap-2"><H1 c="text-center">{title}</H1><T accessibilityLiveRegion="polite" c="text-center text-lg">{text}</T>{finish?.how === "perfect" && <Badge tone="s-ok" icon="mastered" c="self-center">Perfect finish, no misses</Badge>}</Reveal>{finish && end && <Tally right={right} of={of} xp={end.xp} wait={FINISH[mine.kind][finish.how].ms * 0.8} />}{end && good && <ShareProgress cert={cert} c="btn-small" />}</V>
    {!!missed.length && <Reveal i={2} c="gap-3"><H2>Worth another look</H2><V c="flex-row flex-wrap gap-2">{missed.map(e => <Btn key={e.id} c="btn-small" onPress={() => { play("page"); go(`/almanac?cert=${encodeURIComponent(cert)}&term=${e.id}`); }}><Icon name="book" c="size-4 text-primary" /><T style={{ flexShrink: 1 }}>{e.term}</T></Btn>)}</V>{mode !== "recall" && <Btn c="action" onPress={() => open(`/play?mode=recall&ids=${missed.map(e => `s:${e.id}`).join(",")}`)}><Icon name="cards" c="size-5" />Refresh these now</Btn>}</Reveal>}</Page>
    <Dock><Btn c="btn-primary" onPress={() => open(to)}>{cta}</Btn>{mode === "level" && !good && <Btn onPress={() => open(`/lesson/${n}`)}>Reread the lesson</Btn>}{(mode !== "level" || good) && <Btn onPress={() => open("/home")}>Home</Btn>}</Dock></>;
}
function Dock({ children }: { children: React.ReactNode }) { return <V c="border-t border-line bg-surface"><V c="w-full self-center gap-2 p-4 pb-8" style={{ maxWidth: 768 }}>{children}</V></V>; }
