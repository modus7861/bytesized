import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Avatar } from "@bytesized/shared/avatar";
import { Reveal, T } from "~/ui/kit";
import { play, voice } from "~/ui/sound";
import { tick } from "~/ui/touch";
import Character, { type Act, CREW, type Feat, type Mood } from "./Character";

const TRICKS: [Feat, Mood | null][] = [["hop", "proud"], ["wiggle", "surprised"], ["spin", null], ["peek", "curious"], ["hop", "hyped"]];
const linesFor = (look: Avatar) => CREW[look.kind].chat;
/** A character that reacts when tapped and springs back when dragged. Five taps get the full show. A drag starts sideways, so scrolling past one still scrolls. */
export default function Buddy({ look, mood = "idle", size, name, chatty = true, act, quiet }: { /** Holds still until it is touched, so a page has one character moving at a time. */ quiet?: boolean; act?: Act; look: Avatar; mood?: Mood; size: number; name: string; chatty?: boolean }) {
  const [n, setN] = useState(0); const [state, setState] = useState<"rest" | "held" | "react">("rest"); const [thrown, setThrown] = useState(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => () => clearTimeout(t.current), []);
  const party: Act | undefined = !n || thrown ? undefined : n % TRICKS.length === 0 ? "win" : n % TRICKS.length === 3 ? "cheer" : undefined; const [feat, face] = TRICKS[(n + TRICKS.length - 1) % TRICKS.length]; const lines = linesFor(look); const x = useSharedValue(0), y = useSharedValue(0);
  const react = (ms: number) => { setState("react"); clearTimeout(t.current); t.current = setTimeout(() => setState("rest"), ms); };
  const tap = () => { tick(); voice(look.kind); if ((n + 1) % TRICKS.length === 0) play("mastered"); setThrown(false); setN(n + 1); react((n + 1) % TRICKS.length ? 2200 : 5200); };
  const grab = () => { setState("held"); play("grab"); }; const letGo = () => { play("boing"); tick(); setThrown(true); react(900); };
  const pan = usePanGesture({ activeOffsetX: [-10, 10], failOffsetY: [-24, 24], onActivate: () => { "worklet"; scheduleOnRN(grab); }, onUpdate: e => { "worklet"; const k = 46 / (46 + Math.hypot(e.translationX, e.translationY) * 0.35); x.value = e.translationX * k; y.value = e.translationY * k; }, onDeactivate: () => { "worklet"; x.value = withSpring(0, { damping: 9, stiffness: 180 }); y.value = withSpring(0, { damping: 9, stiffness: 180 }); scheduleOnRN(letGo); } });
  const poke = useTapGesture({ maxDistance: 12, onDeactivate: e => { "worklet"; if (!e.canceled) scheduleOnRN(tap); } }); const touch = useExclusiveGestures(pan, poke);
  const pull = useAnimatedStyle(() => { const s = Math.min(0.22, Math.hypot(x.value, y.value) / 400); return { transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${x.value / 8}deg` }, { scaleX: 1 - s / 2 }, { scaleY: 1 + s }] }; });
  const shown: Mood = state === "held" ? "surprised" : state === "react" ? (thrown ? "relieved" : face ?? mood) : mood;
  return <View style={{ width: size, height: size, flexShrink: 0 }}>
    <GestureDetector gesture={touch}><Animated.View accessible accessibilityRole="button" accessibilityLabel={`Say hi to ${name}`} accessibilityActions={[{ name: "activate" }]} onAccessibilityAction={tap} style={pull}><Character still={quiet && state === "rest"} look={look} size={size} mood={shown} act={state === "rest" ? act : state === "react" ? party : undefined} feat={state === "react" && n && !thrown && !party ? feat : null} /></Animated.View></GestureDetector>
    {chatty && state === "react" && n > 0 && !thrown && <View pointerEvents="none" style={{ position: "absolute", bottom: size + 2, left: size / 2 - 88, width: 176, zIndex: 10, alignItems: "center" }}><Reveal key={n} kind="settle" c="rounded-lg border border-line bg-raised px-3 py-1.5"><T accessibilityLiveRegion="polite" c="text-center text-sm">{lines[(n - 1) % lines.length]}</T></Reveal></View>}</View>;
}
