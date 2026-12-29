import { memo, type ReactNode, useEffect, useState } from "react";
import { Pressable, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, type SharedValue, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { Cue } from "@bytesized/shared/art/cues";
import { bitAt, BITS, callAt, camAt, DEPTH, FINISH, GATE, heroAt, lean, NEAR, raysAt, RAYS, ribbonAt, ringAt, runAt, rushAt, SCENES, STAGE, SURF, type Finish as How, type Script, type Shape } from "@bytesized/shared/art/finish";
import type { Avatar } from "@bytesized/shared/avatar";
import type { Token } from "@bytesized/shared/copy/tokens";
import { useCalm } from "~/platform";
import { useColor } from "~/ui/kit";
import { play, voice } from "~/ui/sound";
import { tick } from "~/ui/touch";
import Character, { type Mood } from "./Character";

/**
 * The learner's character crosses the finish line in its own way. One clock on the UI thread drives every layer. The scenery is painted once
 * and then only shifted, turned and faded, and the character is redrawn once, under the flash of the landing.
 */
type Show = { s: Script; p: SharedValue<number> }; type Box = { at?: StyleProp<ViewStyle>; children?: ReactNode };
const FULL: ViewStyle = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }; const LEFT: ViewStyle = { position: "absolute", left: 0, top: 0 };
function World({ s, p, children }: Show & Box) { const style = useAnimatedStyle(() => { const [rx, ry, rz, z, x, y] = camAt(s, p.value); return { transform: [{ perspective: 700 }, { translateX: x }, { translateY: y }, { rotateX: `${rx}deg` }, { rotateY: `${ry}deg` }, { rotate: `${rz}deg` }, { scale: z }] }; }); return <Animated.View style={[FULL, style]}>{children}</Animated.View>; }
/** Scenery: where it starts, how far the run carries it, and how much a turn of the scene moves it. */
function Far({ s, p, from, by, turn, at, children }: Show & Box & { from: number; by: number; turn: number }) { const style = useAnimatedStyle(() => ({ transform: [{ translateX: from - runAt(s, p.value) * by + lean(s, p.value, turn) }] })); return <Animated.View style={[LEFT, at, style]}>{children}</Animated.View>; }
function Hero({ s, p, at, children }: Show & Box) { const style = useAnimatedStyle(() => { const [x, y, r, w, h] = heroAt(s, p.value); return { transform: [{ translateX: x }, { translateY: y }, { rotate: `${r}deg` }, { scaleX: w }, { scaleY: h }] }; }); return <Animated.View style={[at, style]}>{children}</Animated.View>; }
function Ribbon({ s, p, side, color }: Show & { side: 1 | -1; color: string }) { const style = useAnimatedStyle(() => { const [r, x, o] = ribbonAt(s, p.value); return { opacity: o, transform: [{ translateX: -side * x }, { rotate: `${side * r}deg` }] }; }); return <Animated.View style={[{ position: "absolute", left: side > 0 ? 18 : 88, top: 92, width: 70, height: 10, backgroundColor: color, transformOrigin: side > 0 ? "left center" : "right center" }, style]} />; }
function Rush({ s, p, i, color }: Show & { i: number; color: string }) { const style = useAnimatedStyle(() => { const [x, o] = rushAt(s, p.value, i); return { opacity: p.value >= 1 ? 0 : o, transform: [{ translateX: x }] }; }); return <Animated.View style={[{ position: "absolute", left: 0, top: 26 + ((i * 67) % 176), width: 60 + (i % 3) * 44, height: 2 + (i % 2), borderRadius: 2, backgroundColor: color }, style]} />; }
function Bit({ s, p, i, n, d, color }: Show & { i: number; n: number; d: string; color: string }) { const style = useAnimatedStyle(() => { const [x, y, r, z, o] = bitAt(s, p.value, i, n); return { opacity: o, transform: [{ translateX: x }, { translateY: y }, { rotate: `${r}deg` }, { scale: z }] }; }); return <Animated.View style={[{ position: "absolute", left: 172, top: STAGE.floor - 34 }, style]}><Svg width={16} height={16} viewBox="0 0 20 20"><Path d={d} fillRule="evenodd" fill={color} /></Svg></Animated.View>; }
function Ring({ s, p, color }: Show & { color: string }) { const style = useAnimatedStyle(() => { const [z, o] = ringAt(s, p.value); return { opacity: o, transform: [{ scaleX: z }, { scaleY: z * 0.26 }] }; }); return <Animated.View style={[{ position: "absolute", left: 80, top: STAGE.floor - 100, width: 200, height: 200, borderRadius: 100, borderWidth: 6, borderColor: color }, style]} />; }
function Rays({ s, p, color }: Show & { color: string }) { const style = useAnimatedStyle(() => { const [r, z, o] = raysAt(s, p.value); return { opacity: o, transform: [{ rotate: `${r}deg` }, { scale: z }] }; }); return <Animated.View style={[{ position: "absolute", left: -20, top: STAGE.floor - 260 }, style]}><Svg width={400} height={400}><Path d={RAYS} fill={color} /></Svg></Animated.View>; }
function Call({ s, p, children }: Show & Box) { const style = useAnimatedStyle(() => { const [z, r, o] = callAt(s, p.value); return { opacity: o, transform: [{ rotate: `${r}deg` }, { scale: z }] }; }); return <Animated.View style={[{ position: "absolute", left: 12, right: 12, top: 8, alignItems: "center" }, style]}>{children}</Animated.View>; }
const Art = memo(function Art({ shapes, w, h }: { shapes: Shape[]; w: number; h: number }) { const color = useColor(); return <Svg accessible={false} width={w} height={h}>{shapes.map((x, i) => <Path key={i} d={x.d} fill={color(x.f)} fillOpacity={x.o ?? 1} />)}</Svg>; });

/** A tap plays it again. */
export default function Finish({ look, how, sign, cue, mood }: { look: Avatar; how: How; sign: string; cue: Cue; mood: Mood }) {
  const show = FINISH[look.kind]; const s = show[how]; const scene = SCENES[show.scene]; const calm = useCalm(); const color = useColor(); const p = useSharedValue(calm ? 1 : 0); const [take, setTake] = useState(0); const [landed, setLanded] = useState(calm); const { floor, hero, gate } = STAGE; const n = how === "perfect" ? 20 : 12; const wide = Math.min(useWindowDimensions().width - 32, 448);
  useEffect(() => {
    if (calm) { p.value = 1; setLanded(true); play(cue); return; }
    setLanded(false); p.value = 0; p.value = withDelay(80, withTiming(1, { duration: s.ms, easing: Easing.linear })); play("beam"); const at = (q: number, f: () => void) => setTimeout(f, 80 + s.ms * q);
    const all = [at(s.cross, () => play("grab")), at(s.hit, () => { setLanded(true); play(cue); }), at(Math.min(1, s.hit + 900 / s.ms), () => voice(look.kind))]; if (how === "perfect") all.push(at(s.hit + 0.07, tick), at(s.hit + 0.12, tick)); return () => { all.forEach(clearTimeout); cancelAnimation(p); };
  }, [take, calm]); // eslint-disable-line react-hooks/exhaustive-deps -- one show, one set of sounds
  const all = { s, p }; const c = (t: Token) => color(t); const size = { fontFamily: "Condensed-700", textAlign: "center" as const };
  return <Pressable accessibilityRole="button" accessibilityLabel={`${s.call}. Play the finish again`} onPress={() => { if (landed && !calm) setTake(take + 1); }} style={{ width: wide, height: (wide * STAGE.h) / STAGE.w, overflow: "hidden", borderRadius: 16, borderWidth: 1, borderColor: c("line"), backgroundColor: c(scene.sky) }}>
    <View pointerEvents="none" style={{ width: STAGE.w, height: STAGE.h, transform: [{ scale: wide / STAGE.w }], transformOrigin: "top left" }}>
      <World {...all}><Far {...all} from={-120} by={DEPTH.back} turn={0.8}><Art shapes={scene.back} w={720} h={STAGE.h} /></Far><Far {...all} from={-90} by={DEPTH.mid} turn={0.2}><Art shapes={scene.mid} w={720} h={STAGE.h} /></Far>
        <View style={{ position: "absolute", left: -200, width: 760, top: floor - 6, height: 140, backgroundColor: c(scene.floor) }} /><Far {...all} from={-60} by={DEPTH.near} turn={-0.6} at={{ top: floor + 8 }}><Art shapes={NEAR} w={960} h={40} /></Far>
        {how === "perfect" && <Rays {...all} color={c("amber")} />}
        <Far {...all} from={DEPTH.gate} by={DEPTH.gate} turn={0} at={{ left: 180 - gate.w / 2, top: floor - gate.h, width: gate.w, height: gate.h }}><Art shapes={GATE} w={gate.w} h={gate.h} /><Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={{ ...size, position: "absolute", left: 6, right: 6, top: 4, fontSize: 21, lineHeight: 29, color: c("on-cobalt") }}>{sign}</Text><Ribbon {...all} side={1} color={c("coral")} /><Ribbon {...all} side={-1} color={c("coral")} /></Far>
        <Ring {...all} color={c("amber")} /><Hero {...all} at={{ position: "absolute", left: 180 - hero / 2, top: floor - hero + 6, width: hero, height: hero }}><Character look={look} size={hero} mood={mood} act={landed ? (calm ? undefined : how) : "run"} /></Hero>
        {show.scene === "sea" && <Far {...all} from={-60} by={DEPTH.near} turn={-0.6} at={{ top: floor - 16, opacity: 0.7 }}><Art shapes={SURF} w={960} h={120} /></Far>}</World>
      {s.rush > 0 && !calm && Array.from({ length: 6 }, (_, i) => <Rush key={i} {...all} i={i} color={c("on-rail")} />)}
      {!calm && Array.from({ length: n }, (_, i) => <Bit key={i} {...all} i={i} n={n} d={BITS[show.bit]} color={c(show.colors[i % show.colors.length])} />)}
      <Call {...all}><View style={{ maxWidth: "100%", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: c(how === "perfect" ? "amber" : "rail") }}><Text allowFontScaling={false} numberOfLines={1} style={{ ...size, fontSize: how === "perfect" ? 24 : 18, lineHeight: how === "perfect" ? 30 : 23, color: c(how === "perfect" ? "on-fill" : "on-rail") }}>{s.call}</Text></View></Call></View></Pressable>;
}
