import { Redirect } from "expo-router";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { useStudy } from "@bytesized/shared/app/study";
import { useShownPath } from "@bytesized/shared/app/tour";
import { health, newTrack, nextCheckpoint, type Level, type Track } from "@bytesized/shared/campaign";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { levelText, stateOf, WORDS, type LevelState as State } from "@bytesized/shared/copy/words";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import Character, { HOSTS } from "~/parts/Character";
import { Word } from "~/parts/Controls";
import Decay from "~/parts/Decay";
import { PackBadge } from "~/parts/Downloads";
import Screen, { Bubble, Spot, useScroller } from "~/parts/Screen";
import { MapSkeleton } from "~/parts/Skeleton";
import { Arc, Badge } from "~/parts/Status";
import { platform, useCalm } from "~/platform";
import { levelPackState, useDownloads } from "~/platform/material";
import { Btn, go, H1, H2, Icon, type IconName, Page, Press, Reveal, Row, type Seat, T, useColor, V } from "~/ui/kit";
import { play } from "~/ui/sound";

const W = 320, H = 104, SWAY = [0, 62, 92, 48, 0, -62, -92, -48]; const LANDMARK: IconName[] = ["gate", "bolt", "build", "log", "map", "cards"];
const FILL: Record<State, string> = { done: "bg-phosphor text-on-fill", skipped: "bg-stage text-ok border-phosphor", next: "bg-signal text-on-fill", gate: "bg-amber text-on-fill", locked: "bg-raised text-muted border-line" };
const x = (i: number) => W / 2 + SWAY[i % SWAY.length]; const y = (i: number) => i * H + H / 2;
const trail = (from: number, to: number) => { let s = `M${x(from)} ${y(from)}`; for (let i = from + 1; i <= to; i++) s += `C${x(i - 1)} ${y(i - 1) + H / 2} ${x(i)} ${y(i) - H / 2} ${x(i)} ${y(i)}`; return s; };

/** The active path as an expedition: domains are regions, objectives are stretches of trail, and every fifth stop is a checkpoint. */
export default function MapPage() { const path = useShownPath(); return path ? <Expedition key={path} cert={path} /> : <Redirect href="/paths" />; }
function Expedition({ cert }: { cert: Cert }) {
  const st = useStudy(cert); const k = st.campaigns[cert]; const t = st.tracks[cert] ?? newTrack(); const blocked = health(t).state === "exam"; const now = Math.min(k.total, t.cleared + 1); const [pick, setPick] = useState<number | null>(null); const sel = k.levels[Math.min(k.total, pick ?? now) - 1];
  if (!st.ready) return <Screen at="/map" top="main" bottom={false}><Page wide><MapSkeleton /></Page></Screen>;
  return <Screen at="/map" top="main" bottom={false} dock={<Panel key={sel.n} cert={cert} l={sel} s={stateOf(t, sel, blocked)} t={t} blocked={blocked} />}><Trails cert={cert} t={t} blocked={blocked} now={now} sel={sel.n} pick={setPick} /></Screen>;
}
/** Rings that spread from the level to play next. */
function Ping({ round }: { round: number }) { const color = useColor(); const calm = useCalm(); if (calm) return null; return <>{[0, 1200].map(d => <Ring key={d} late={d} radius={round} color={color("signal")} />)}</>; }
function Ring({ late, radius, color }: { late: number; radius: number; color: string }) { const p = useSharedValue(0); useEffect(() => { p.value = withDelay(late, withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.cubic) }), -1)); }, [p, late]); const style = useAnimatedStyle(() => ({ opacity: 0.8 * (1 - p.value), transform: [{ scale: 1 + p.value * 0.55 }] })); return <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: -2, borderRadius: radius, borderWidth: 3, borderColor: color }, style]} />; }
const Dash = Animated.createAnimatedComponent(Path);
/** The stretch being walked. Its dots move toward the next level. */
function Live({ d, color }: { d: string; color: string }) { const calm = useCalm(); const at = useSharedValue(0); useEffect(() => { if (!calm) at.value = withRepeat(withTiming(-15, { duration: 700, easing: Easing.linear }), -1); }, [at, calm]); const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: at.value })); return <Dash d={d} stroke={color} strokeDasharray="2 13" strokeLinecap="round" animatedProps={animatedProps} />; }

type Region = { name: string; weight: number; from: number; to: number; levels: Level[] };
function Trails({ cert, t, blocked, now, sel, pick }: { cert: Cert; t: Track; blocked: boolean; now: number; sel: number; pick: (n: number) => void }) {
  const k = useStudy(cert).campaigns[cert]; const { list, y: at } = useScroller(); const here = useRef<Seat>(null); const gate = Math.min(k.total, nextCheckpoint(t)); const guide = HOSTS[cert]; const pickNow = useRef(pick); pickNow.current = pick; const [tap] = useState(() => (n: number) => { play("tap"); pickNow.current(n); });
  const regions = useMemo<Region[]>(() => k.domains.map(d => ({ name: d.name, weight: d.weight, from: d.from, to: d.to, levels: k.levels.filter(l => l.domain === d.id) })), [k]);
  useEffect(() => { if (t.cleared < 2) return; const f = setTimeout(() => here.current?.measureInWindow((_x, top) => list.current?.scrollTo({ y: Math.max(0, at.current + top - 260), animated: !platform.calm() })), 250); return () => clearTimeout(f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <Page wide c="gap-8" scroller={list} onScroll={e => { at.current = e.nativeEvent.contentOffset.y; }}><Row c="gap-5"><Arc value={t.cleared / k.total} size={104}><V c="items-center"><T c="font-display text-3xl font-bold leading-none">{Math.min(t.cleared, k.total)}</T><T c="text-sm text-muted">of {k.total}</T></V></Arc>
      <V c="flex-1 gap-2"><H1>{nameOf(cert)} expedition</H1><T>Clear levels one at a time, or take the next Checkpoint early to skip the levels before it. <Word onPress={() => go("/paths")}>Change path</Word></T></V></Row>
    {blocked && <Decay t={t} />}{regions.map((r, i) => <RegionCard key={r.from} r={r} i={i} t={t} blocked={blocked} now={now} gate={gate} sel={sel >= r.from && sel <= r.to ? sel : 0} tap={tap} here={here} cert={cert} />)}
    {!blocked && <Decay t={t} />}<V c="flex-row items-end gap-3"><Buddy look={guide.look} size={104} name={guide.name} /><Bubble>{t.cleared === 0 ? "Level 1 is the easy part. Tap me if you get bored." : `Checkpoint at level ${gate}. Think you know it already?`}</Bubble></V></Page>;
}
const RegionCard = memo(function RegionCard({ r, i: place, t, blocked, now, gate, sel, tap, here, cert }: { r: Region; i: number; t: Track; blocked: boolean; now: number; gate: number; sel: number; tap: (n: number) => void; here: React.RefObject<Seat | null>; cert: Cert }) {
  const color = useColor(); const { levels } = r; const done = levels.filter(l => l.n <= t.cleared).length; const reach = levels.findIndex(l => l.n > t.cleared); const at = reach < 0 ? levels.length - 1 : reach - (levels[reach].n === now ? 0 : 1);
  return <V c="card overflow-hidden"><Row c="gap-4 border-b border-line bg-raised p-4"><V c="size-14 items-center justify-center rounded-xl bg-cobalt text-on-cobalt"><Icon name={LANDMARK[place % LANDMARK.length]} c="size-8" /></V><V c="flex-1"><H2>{r.name}</H2><T c="text-sm text-muted">{r.weight}% of the exam. Levels {r.from} to {r.to}.</T></V><Arc value={levels.length ? done / levels.length : 0} size={52}><T c="text-sm font-bold">{done}</T></Arc></Row>
    <View style={{ width: W, height: levels.length * H, alignSelf: "center" }}><Svg accessible={false} width={W} height={levels.length * H} fill="none" strokeWidth={7} style={{ position: "absolute" }}><Path d={trail(0, levels.length - 1)} stroke={color("edge")} strokeDasharray="2 13" strokeLinecap="round" />{at > 0 && <Path d={trail(0, at)} stroke={color("phosphor")} strokeLinecap="round" opacity={0.75} />}{at >= 0 && at < levels.length - 1 && done < levels.length && levels[0].n <= now && <Live d={trail(at, Math.min(levels.length - 1, at + 1))} color={color("signal")} />}</Svg>
      {levels.map((l, i) => { const s = stateOf(t, l, blocked); const size = l.checkpoint ? 78 : 62; const round = l.checkpoint ? 16 : 999; const on = sel === l.n; return <View key={l.n} style={{ position: "absolute", left: x(i) - size / 2, top: y(i) - size / 2, width: size, height: size }}>
        {s === "next" && <Ping round={round} />}{on && <View pointerEvents="none" style={{ position: "absolute", inset: -7, borderRadius: round + 7, borderWidth: 3, borderColor: color("primary") }} />}
        <Spot id={l.n === now ? "level" : l.n === gate ? "gate" : undefined}><Press ref={l.n === now ? here : undefined} accessibilityState={{ selected: on }} accessibilityLabel={`Level ${l.n}, ${l.title}. ${WORDS[s]}`} onPress={() => tap(l.n)} style={{ width: size, height: size }} c={`items-center justify-center border-2 border-transparent font-display text-2xl font-bold ${l.checkpoint ? "rounded-2xl" : "rounded-full"} ${FILL[s]}`}>
          {s === "locked" ? <Icon name={l.checkpoint ? "gate" : "lock"} c="size-6" /> : s === "done" ? <Icon name={l.checkpoint ? "gate" : "mastered"} c="size-7" /> : s === "skipped" ? <Icon name="skip" /> : l.checkpoint ? <Icon name="gate" c="size-8" /> : l.n}</Press></Spot>
        {l.n === now && !blocked && <View pointerEvents="none" style={[{ position: "absolute", top: -8 }, x(i) > W / 2 ? { right: size + 4 } : { left: size + 4 }]}><Character look={HOSTS[cert].look} mood="curious" size={62} /></View>}</View>; })}</View></V>;
});
function Panel({ cert, l, s, t, blocked }: { cert: Cert; l: Level; s: State; t: Track; blocked: boolean }) {
  const d = useDownloads(); return <Reveal kind="fade" c="gap-2"><V c="flex-row flex-wrap items-center gap-2"><T c="text-sm text-muted">Level {l.n}{l.parts > 1 ? `, part ${l.part} of ${l.parts}` : ""}</T><Badge tone={s === "locked" ? "s-info" : s === "gate" ? "s-due" : s === "next" ? "s-learn" : "s-ok"} c="self-center">{WORDS[s]}</Badge><PackBadge state={levelPackState(d, cert, l.n)} /></V>
    <Row c="gap-3"><V c="flex-1"><H2>{l.title}</H2><T c="text-sm text-muted">{levelText(l, s, t, blocked)}</T></V>{s !== "locked" && <Btn accessibilityLabel={l.checkpoint ? "See the Checkpoint" : l.n <= t.cleared ? "Review lesson" : "Open lesson"} c="btn-primary px-4" onPress={() => { play("page"); go(`/lesson/${l.n}`); }}>{l.checkpoint ? "See it" : l.n <= t.cleared ? "Review" : "Open"}</Btn>}</Row></Reveal>;
}
