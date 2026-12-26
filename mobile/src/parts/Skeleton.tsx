import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, FadeIn } from "react-native-reanimated";
import { useAvatar, useDances } from "@bytesized/shared/app/prefs";
import { LEG } from "@bytesized/shared/campaign";
import { useCalm } from "~/platform";
import { Row, T, useColor, V } from "~/ui/kit";
import Character from "./Character";

const LONG = 3500; let turn = 0;
/**
 * The learner's own character, busy with what is loading: running for a move, a page or a sync, thinking while questions or reviewer material are put together.
 * After a few seconds it starts to groove instead, unless that is switched off. It is the same drawing throughout, so nothing blinks or shifts.
 */
export function AvatarWait({ act = "run", size = 72 }: { act?: "run" | "think"; size?: number }) {
  const look = useAvatar(); const dances = useDances(); const [long, setLong] = useState(false); const [mine] = useState(() => turn++); useEffect(() => { if (!dances) { setLong(false); return; } const t = setTimeout(() => setLong(true), LONG); return () => clearTimeout(t); }, [dances]);
  return <Character look={look} size={size} act={long ? "dance" : act} turn={mine} mood={long ? "relieved" : act === "think" ? "curious" : "idle"} />;
}
/** The character beside words that say what is being prepared. */
export const Signal = ({ label, act }: { label: string; act?: "run" | "think" }) => <Row c="gap-3 text-sm font-bold"><AvatarWait act={act} size={64} /><T style={{ flexShrink: 1 }}>{label}</T></Row>;
function Dot({ i }: { i: number }) { const color = useColor(); const calm = useCalm(); const o = useSharedValue(1); useEffect(() => { if (!calm) o.value = withDelay(i * 150, withRepeat(withTiming(0.45, { duration: 450 }), -1, true)); }, [o, i, calm]); const style = useAnimatedStyle(() => ({ opacity: o.value })); return <Animated.View style={[{ width: 7, height: 7, borderRadius: 4, backgroundColor: color("primary") }, style]} />; }
/** Three beating dots for a button that is working, with the words beside them. */
export const Dots = ({ label }: { label: string }) => <Row c="gap-2"><Row c="gap-1">{[0, 1, 2].map(i => <Dot key={i} i={i} />)}</Row><T>{label}</T></Row>;

/** Placeholders shaped like the content they stand in for. Nothing shows if the content is ready within 120 ms, and nothing waits for the animation. */
function Wrap({ label, act, children }: { label: string; act?: "run" | "think"; children: (beat: SharedValue<number>) => ReactNode }) {
  const calm = useCalm(); const beat = useSharedValue(1); useEffect(() => { if (!calm) beat.value = withRepeat(withTiming(0.5, { duration: 800 }), -1, true); }, [beat, calm]);
  return <Animated.View entering={FadeIn.delay(120).duration(160)} accessible accessibilityRole="progressbar" accessibilityLabel={label}>{children(beat)}<View style={{ position: "absolute", top: 90, left: 0, right: 0, alignItems: "center" }}><V c="rounded-xl border border-line bg-raised px-4 py-3" style={{ boxShadow: "0 10px 30px rgba(5, 9, 13, 0.3)" }}><Signal label={label} act={act} /></V></View></Animated.View>;
}
function Bone({ beat, c }: { beat: SharedValue<number>; c: string }) { const style = useAnimatedStyle(() => ({ opacity: beat.value })); return <Animated.View style={style}><V c={`skeleton ${c}`} /></Animated.View>; }
const many = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));
export const CardSkeleton = () => <Wrap label="Opening your path">{b => <V c="card p-5 gap-4"><Bone beat={b} c="h-6 w-24 rounded-full" /><Bone beat={b} c="h-8 w-3/4" /><Bone beat={b} c="h-4 w-full" /><Bone beat={b} c="h-12 w-full rounded-2xl" /></V>}</Wrap>;
export const ListSkeleton = ({ rows = 5, label = "Loading", act }: { rows?: number; label?: string; act?: "run" | "think" }) => <Wrap label={label} act={act}>{b => <V c="card">{many(rows, i => <Row key={i} c={`gap-3 p-4 ${i ? "border-t border-line" : ""}`}><Bone beat={b} c="size-8 rounded-full" /><V c="flex-1 gap-2"><Bone beat={b} c="h-4 w-2/3" /><Bone beat={b} c="h-3 w-1/3" /></V></Row>)}</V>}</Wrap>;
export const DrillSkeleton = ({ mode = "refresher", n }: { mode?: string; n?: number }) => <Wrap act="think" label={mode === "checkpoint" || (mode === "level" && n && n % LEG === 0) ? "Setting up the Checkpoint" : { level: `Setting up level ${n}`, retention: "Setting up your Retention Exam", incident: "Opening the incident log", recall: "Shuffling your cards" }[mode] ?? "Building your refresher"}>{b => <V c="gap-4"><Bone beat={b} c="h-2 w-full" /><Bone beat={b} c="h-9 w-3/4" /><Bone beat={b} c="h-4 w-full" />{many(4, i => <Bone key={i} beat={b} c="h-12 w-full rounded-2xl" />)}</V>}</Wrap>;
export const StudioSkeleton = ({ label }: { label: string }) => <ListSkeleton rows={4} label={label} act="think" />;
export const MapSkeleton = () => <Wrap label="Unrolling the map">{b => <V c="gap-8"><Row c="gap-5"><Bone beat={b} c="size-[104px] rounded-full" /><V c="flex-1 gap-3"><Bone beat={b} c="h-10 w-3/4" /><Bone beat={b} c="h-4 w-full" /></V></Row><V c="card overflow-hidden"><Row c="gap-4 border-b border-line bg-raised p-4"><Bone beat={b} c="size-14 rounded-xl" /><V c="flex-1"><Bone beat={b} c="h-6 w-1/2" /></V></Row><V c="self-center w-80 py-5" style={{ gap: 42 }}>{[0, 62, 92, 48, 0].map((x, i) => <View key={i} style={{ marginLeft: 129 + x }}><Bone beat={b} c="size-[62px] rounded-full" /></View>)}</V></V></V>}</Wrap>;
export const LessonSkeleton = () => <Wrap label="Opening the lesson">{b => <V c="gap-8"><V c="gap-3"><Bone beat={b} c="h-4 w-20" /><Bone beat={b} c="h-10 w-3/4" /></V><Bone beat={b} c="h-28 w-full rounded-xl" />{many(3, i => <Bone key={i} beat={b} c="h-14 w-full rounded-xl" />)}<Bone beat={b} c="h-32 w-full rounded-xl" /></V>}</Wrap>;
