import { useCallback, useEffect, useRef, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, interpolate, type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { CANVAS } from "@bytesized/shared/copy/tokens";
import { useCalm } from "~/platform";
import Character from "./Character";

/**
 * The first thing on screen. It starts as an exact copy of the system's splash screen, so the change from one to the other cannot be seen, and the app is built
 * underneath while it plays. One clock on the UI thread moves everything, and each picture is painted once. It never keeps a ready app waiting for longer than MS.
 */
export const MS = 1700; const OUT = 260;
/** Whatever happens, the app is shown after this long. */
export const LIMIT = 6000;
const HOLD = "clamp" as const; const EMBLEM = 160, HERO = 124;
type P = { p: SharedValue<number> };
/** A signal from the antenna: rings that spread and fade, one after another. */
function Pulse({ p, i }: P & { i: number }) { const style = useAnimatedStyle(() => { const t = interpolate(p.value, [0.14 + i * 0.11, 0.52 + i * 0.11], [0, 1], HOLD); return { opacity: t <= 0 ? 0 : 0.7 * (1 - t), transform: [{ scale: 0.12 + 0.88 * t }] }; }); return <Animated.View style={[styles.pulse, style]}><Svg width={240} height={240}><Circle cx={120} cy={120} r={116} fill="none" stroke="#35d0dc" strokeWidth={5} /></Svg></Animated.View>; }
export default function Launch({ ready, fonts, onShown, onDone }: { ready: boolean; fonts: boolean; onShown: () => void; onDone: () => void }) {
  const calm = useCalm(); const look = useAvatar(); const p = useSharedValue(0), out = useSharedValue(0); const [played, setPlayed] = useState(false); const begun = useRef(false); const [act, setAct] = useState<"run" | "cheer" | undefined>("run");
  const begin = useCallback(() => { if (begun.current) return; begun.current = true; onShown(); }, [onShown]); // the system's splash goes only once this one is drawn
  useEffect(() => { const safety = setTimeout(begin, 400); if (calm) { p.value = 1; setAct(undefined); const t = setTimeout(() => setPlayed(true), 500); return () => { clearTimeout(t); clearTimeout(safety); }; } p.value = withTiming(1, { duration: MS, easing: Easing.linear }); const land = setTimeout(() => setAct("cheer"), MS * 0.62), end = setTimeout(() => setPlayed(true), MS); return () => { clearTimeout(land); clearTimeout(end); clearTimeout(safety); }; }, [calm, p, begin]);
  useEffect(() => { if (!ready || !played) return; out.value = withTiming(1, { duration: OUT, easing: Easing.in(Easing.quad) }); const t = setTimeout(onDone, OUT + 20); return () => clearTimeout(t); }, [ready, played, out, onDone]);
  const all = useAnimatedStyle(() => ({ opacity: 1 - out.value })); const scene = useAnimatedStyle(() => ({ transform: [{ scale: calm ? 1 : 1 + 0.12 * out.value }] }));
  const emblem = useAnimatedStyle(() => ({ transform: [{ translateY: calm ? 0 : interpolate(p.value, [0, 0.08, 0.22, 0.56, 0.62, 0.7, 0.78], [0, 6, -74, -74, -66, -78, -74], HOLD) }, { scale: calm ? 1 : interpolate(p.value, [0, 0.08, 0.22], [1, 0.94, 0.86], HOLD) }] }));
  const hero = useAnimatedStyle(() => ({ opacity: calm ? 0 : p.value > 0.12 ? 1 : 0, transform: [{ translateX: interpolate(p.value, [0.12, 0.44, 0.62], [-280, -64, 0], HOLD) }, { translateY: interpolate(p.value, [0.44, 0.53, 0.62, 0.68, 0.74], [0, -46, 0, -8, 0], HOLD) }, { scaleY: interpolate(p.value, [0.4, 0.44, 0.52, 0.62, 0.68, 0.74], [1, 0.86, 1.08, 0.84, 1.04, 1], HOLD) }] }));
  const name = useAnimatedStyle(() => ({ opacity: calm ? 1 : interpolate(p.value, [0.64, 0.78], [0, 1], HOLD), transform: [{ translateY: calm ? 0 : interpolate(p.value, [0.64, 0.8], [16, 0], HOLD) }] }));
  return <Animated.View accessible accessibilityLabel="Opening ByteSized" style={[StyleSheet.absoluteFill, { backgroundColor: CANVAS }, all]}><Animated.View style={[styles.stage, scene]}>
    <Animated.View style={[styles.emblem, emblem]}>{!calm && [0, 1, 2].map(i => <Pulse key={i} p={p} i={i} />)}<Image fadeDuration={0} onLoadEnd={begin} onError={begin} source={require("../../assets/splash.png")} style={{ width: EMBLEM, height: EMBLEM }} /></Animated.View>
    {!calm && <Animated.View style={[styles.hero, hero]}><Character look={look} size={HERO} act={act} mood={act === "run" ? "idle" : "hyped"} disc={CANVAS} /></Animated.View>}
    <Animated.View style={[styles.name, name]}><Text allowFontScaling={false} style={[styles.word, fonts ? { fontFamily: "Condensed-700" } : { fontWeight: "700" }]}>ByteSized</Text></Animated.View></Animated.View><View /></Animated.View>;
}
const middle = { position: "absolute", left: "50%", top: "50%" } as const;
const styles = StyleSheet.create({
  stage: { flex: 1 }, emblem: { ...middle, width: EMBLEM, height: EMBLEM, marginLeft: -EMBLEM / 2, marginTop: -EMBLEM / 2 }, pulse: { position: "absolute", left: EMBLEM / 2 - 120, top: 28 - 120, width: 240, height: 240 },
  hero: { ...middle, width: HERO, height: HERO, marginLeft: -HERO / 2, marginTop: 4, transformOrigin: "bottom" }, name: { ...middle, width: 280, marginLeft: -140, marginTop: 144, alignItems: "center" }, word: { fontSize: 34, lineHeight: 42, color: "#edf3f7" },
});
