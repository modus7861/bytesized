import { type ReactNode, useEffect } from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import type { Strength } from "@bytesized/shared/campaign";
import { nameOf } from "@bytesized/shared/copy/tracks";
import type { Token } from "@bytesized/shared/copy/tokens";
import { STRENGTH } from "@bytesized/shared/copy/words";
import { sourceLabel } from "@bytesized/shared/study";
import type { Cert } from "@bytesized/shared/types";
import { useCalm } from "~/platform";
import { Icon, type IconName, Reveal, T, useColor, V } from "~/ui/kit";

/** State is always an icon and a word, never color alone. */
export const Badge = ({ tone, icon, children, c = "" }: { tone: string; icon?: IconName; children: ReactNode; c?: string }) => <V accessible c={`badge ${tone} ${c}`} style={{ maxWidth: "100%" }}>{icon && <Icon name={icon} c="size-4" />}<T style={{ flexShrink: 1 }}>{children}</T></V>;
export const StrengthBadge = ({ k }: { k: Strength }) => <Badge tone={STRENGTH[k].tone} icon={STRENGTH[k].icon}>{STRENGTH[k].label}</Badge>;
export function Notice({ tone, icon, children, alert }: { tone: "ok" | "due" | "miss" | "info"; icon?: IconName; children: ReactNode; alert?: boolean }) {
  const icons: Record<typeof tone, IconName> = { ok: "mastered", due: "clock", miss: "flag", info: "notes" };
  return <Reveal><V accessibilityRole={alert ? "alert" : undefined} accessibilityLiveRegion={alert ? "assertive" : "polite"} c={`notice s-${tone}`}><Icon name={icon ?? icons[tone]} c="size-5 mt-0.5" /><T c="flex-1">{children}</T></V></Reveal>;
}
/** Shown on everything no human reviewer has signed off on yet. */
export const DraftBadge = () => <Badge tone="s-info" icon="flag">Unreviewed draft</Badge>;
/** Which exam an item belongs to and that it rests on that exam's own reviewer. Sections are named, files never are. */
export const TrackBadge = ({ cert, src }: { cert: Cert; src?: string[] }) => <Badge tone="s-info" icon="book">{src?.length ? src.slice(0, 2).map(sourceLabel).join("; ") : `From the ${nameOf(cert)} reviewer only`}</Badge>;
export const Sources = ({ refs }: { refs?: string[] }) => refs?.length ? <V c="flex-row flex-wrap gap-1.5" accessibilityLabel="Sources">{refs.map(r => <V key={r} c="tag"><T>{r}</T></V>)}</V> : null;
const Ring = Animated.createAnimatedComponent(Circle); const AROUND = 2 * Math.PI * 44;
/** Progress around a circle. The text inside or beside it carries the meaning. */
export function Arc({ value, size = 96, tone = "phosphor", children }: { value: number; size?: number; tone?: Token; children?: ReactNode }) {
  const v = Math.max(0, Math.min(1, value)); const color = useColor(); const calm = useCalm(); const at = useSharedValue(calm ? v : 0); useEffect(() => { at.value = calm ? v : withTiming(v, { duration: 900, easing: Easing.out(Easing.cubic) }); }, [v, calm, at]); const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: AROUND * (1 - at.value), strokeOpacity: at.value > 0.004 ? 1 : 0 }));
  return <View style={{ width: size, height: size, flexShrink: 0, alignItems: "center", justifyContent: "center" }}><Svg accessible={false} width={size} height={size} viewBox="0 0 100 100" fill="none" strokeWidth={9} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}><Circle cx="50" cy="50" r="44" stroke={color("line")} /><Ring cx="50" cy="50" r="44" stroke={color(tone)} strokeLinecap="round" strokeDasharray={`${AROUND} ${AROUND}`} animatedProps={animatedProps} /></Svg>{children}</View>;
}
const COLORS: Token[] = ["phosphor", "signal", "amber", "coral", "cobalt"];
function Spark({ i, late }: { i: number; late: number }) { const color = useColor(); const p = useSharedValue(0); useEffect(() => { p.value = withDelay(late + (i % 4) * 45, withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) })); }, [p, i, late]); const reach = 90 + (i % 3) * 34; const style = useAnimatedStyle(() => ({ opacity: p.value < 0.1 ? p.value * 10 : 1 - p.value, transform: [{ rotate: `${i * 20}deg` }, { translateY: -reach * p.value }, { scale: 1 - 0.6 * p.value }] })); return <Animated.View style={[{ position: "absolute", width: 9, height: 9, left: -4, top: -4, borderRadius: 2, backgroundColor: color(COLORS[i % 5]) }, style]} />; }
/** Sparks from the middle of whatever holds it. */
export const Burst = ({ late = 0 }: { late?: number }) => useCalm() ? null : <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, zIndex: 5 }}>{Array.from({ length: 18 }, (_, i) => <Spark key={i} i={i} late={late} />)}</View>;
