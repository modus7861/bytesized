import { type ReactNode, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Keyboard } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { SURE, useQuestion } from "@bytesized/shared/app/question";
import { KIND } from "@bytesized/shared/copy/tracks";
import type { Cur, Result } from "@bytesized/shared/draft";
import type { ScenarioRow } from "@bytesized/shared/types";
import { useCalm } from "~/platform";
import { Btn, Field, Grid, H1, H2, Icon, Page, Reveal, Row, type Scroller, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import Character, { HOSTS } from "./Character";
import { Bullets, Details } from "./Controls";
import Drill, { DrillMemory } from "./Drills";
import { Badge, DraftBadge, Sources, TrackBadge } from "./Status";
import Term from "./Term";

const Scale = ({ label, low, high, value, onPick }: { label: string; low: string; high: string; value?: number | null; onPick: (n: number) => void }) => <V accessibilityRole="radiogroup" accessibilityLabel={label} c="gap-1"><T c="font-bold">{label}</T><Row c="gap-2">{[1, 2, 3, 4, 5].map(n => <Btn key={n} accessibilityRole="radio" accessibilityState={{ checked: value === n }} accessibilityLabel={`${n} of 5`} onPress={() => onPick(n)} c={`size-12 px-0 ${value === n ? "on" : ""}`}>{n}</Btn>)}</Row><Row c="w-[272px] justify-between text-sm text-muted"><T>{low}</T><T>{high}</T></Row></V>;
function Shake({ on, children }: { on: boolean; children: ReactNode }) { const calm = useCalm(); const x = useSharedValue(0); useEffect(() => { if (on && !calm) x.value = withSequence(withRepeat(withTiming(6, { duration: 55 }), 4, true), withTiming(0, { duration: 55 })); }, [on, calm, x]); const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] })); return <Animated.View style={style}>{children}</Animated.View>; }

/** One question: answer, lock in by saying how sure you are, then see it marked in place with the reasoning. `cur` is where the learner left it, and `onCur` hears about every change. */
export default function Player({ s, seed, mode, streak, last, cur, onCur, onNext }: { s: ScenarioRow; seed: string; mode: string; streak: number; last: boolean; cur: Cur | null; onCur: (c: Cur, soon?: boolean) => void; onNext: (r: Result) => void }) {
  const { answer, ok, locked, ready, missed, lock, event, saveErr, memory, mood, after, topic, again, others, inPlace, shown, change, lockIn, forward, rate } = useQuestion({ s, seed, mode, streak, cur, onCur, onNext, play }); const guide = HOSTS[s.cert_code]; const mine = useAvatar(); const list = useRef<Scroller>(null); const safe = useSafeAreaInsets(); const [typed] = useState(() => cur?.lock?.event.comment ?? "");
  useEffect(() => { if (ok === null) return; Keyboard.dismiss(); list.current?.scrollTo({ y: 0, animated: false }); AccessibilityInfo.announceForAccessibility(`${ok ? "Correct" : "Not quite"}. ${after}`); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!answer) return null;
  return <><Page scroller={list} c="gap-5"><Reveal c="gap-5"><V c="gap-3"><V c="flex-row items-start gap-4"><V c="flex-1 gap-2"><V c="flex-row flex-wrap items-center gap-2 text-sm text-muted"><Icon name={KIND[s.kind].icon} c="size-5 text-primary" /><T>{KIND[s.kind].label}</T>{!s.reviewed_by && <DraftBadge />}<TrackBadge cert={s.cert_code} /></V><H1 c="text-3xl md:text-4xl">{s.title}</H1></V><Character look={guide.look} mood={mood} size={72} /></V><T c="text-lg">{s.payload.prompt}</T></V>
      <Shake on={ok === false && !cur?.lock?.applied}><DrillMemory.Provider value={memory}><Drill s={s} value={answer} locked={locked} onChange={change} /></DrillMemory.Provider></Shake></Reveal>
    {locked && <Reveal c="gap-5">
      <V c="gap-2"><H2>Why the right answer holds</H2><T>{s.kind === "match" || (s.kind === "policy" && s.payload.entries) ? `${ok ? "Every pair and pick lines up." : "The marks above show what belongs where."} Open a term below for the full entry.` : s.payload.explanation}</T><Sources refs={s.payload.refs} /></V>
      {(inPlace || !!others.length) && <V c="gap-2"><H2>{s.kind === "match" || s.kind === "sequence" || s.kind === "fill" ? "Where it went wrong" : "Why the others fail"}</H2>{inPlace ? <T>{s.kind === "log" ? "Each line above says what it shows." : "Each choice above says what it really is."}</T> : others.map((x, i) => <V key={i} c="card px-4 py-3"><T c={`font-bold ${s.kind === "command" ? "font-mono" : ""}`}>{x.label}</T><T c="text-sm text-muted">{x.text}</T></V>)}</V>}
      <V c="gap-2"><H2>{ok ? "What this trains" : "What to refresh"}</H2><T>{ok ? <><T c="font-bold">{topic.name}</T>. Right answers push it further out.</> : <><T c="font-bold">{again.length ? again.join(", ") : topic.name}</T> {again.length > 1 ? "are" : "is"} lined up for your 2-minute refresher.</>}{lock?.returns ? ` This question comes back ${lock.returns}.` : ""}</T>
        {topic.lesson && <Details head={<Row c="gap-2 font-bold"><Icon name="cards" c="size-5 text-primary" /><T c="flex-1">Quick recap: {topic.lesson.title}</T></Row>}><V c="gap-2 px-4 pb-4"><T>{topic.lesson.model}</T><Bullets items={topic.lesson.points ?? []} /></V></Details>}{!!topic.sources.length && <T c="text-sm text-muted">Based on: {topic.sources.join("; ")}.</T>}</V>
      {!!shown.length && <V accessibilityLabel="From the Almanac" c="gap-2">{shown.map(e => <Details key={e.id} head={<Row c="gap-2 font-bold"><Icon name="book" c="size-5 text-primary" /><T c="flex-1">{e.term}</T>{missed.includes(e.id) && <Badge tone="s-due" c="self-center">Revisit</Badge>}</Row>}><V c="px-4 pb-4"><Term e={e} /></V></Details>)}</V>}
      {!!saveErr && <T accessibilityRole="alert" c="text-miss">{saveErr}</T>}
      <Details head={<T c="font-bold">Rate this question (optional)</T>}><V c="gap-4 px-4 pb-4"><Scale label="How hard was it?" low="Easy" high="Hard" value={event?.perceived_difficulty} onPick={n => rate({ perceived_difficulty: n })} /><Scale label="How clear was it?" low="Confusing" high="Clear" value={event?.perceived_clarity} onPick={n => rate({ perceived_clarity: n })} /><V c="gap-1"><T c="font-bold">Anything wrong or confusing?</T><Field accessibilityLabel="Anything wrong or confusing?" multiline maxLength={1000} c="min-h-20" defaultValue={typed} onChangeText={t => rate({ comment: t.trim() || null })} /></V></V></Details></Reveal>}</Page>
    <V accessibilityLiveRegion="polite" c={`border-t border-line ${!locked ? "bg-surface" : ok ? "s-ok" : "s-miss"}`} style={{ paddingBottom: safe.bottom }}><V c="w-full self-center p-4" style={{ maxWidth: 768 }}>
      {locked ? <Reveal c="gap-3"><Row c="gap-3"><Character look={mine} mood={mood} act={ok ? "cheer" : undefined} size={64} /><V c="flex-1"><Row c="gap-1.5 font-display text-xl font-bold"><Icon name={ok ? "mastered" : "missed"} c="size-5" /><T>{ok ? "Correct" : "Not quite"}</T></Row><T>{after}</T></V></Row><Btn c="btn-primary" onPress={forward}>{last ? "Finish" : "Continue"}</Btn></Reveal>
        : <V c="gap-3"><T c="text-center">{ready ? <><T c="font-bold">How sure are you?</T> This locks in your answer.</> : KIND[s.kind].hint}</T><Grid cols={3} gap={8}>{SURE.map(([text, n]) => <Btn key={n} disabled={!ready} c="w-full px-1" onPress={() => lockIn(n)}>{text}</Btn>)}</Grid></V>}</V></V></>;
}
