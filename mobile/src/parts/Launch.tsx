import { memo, useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, StyleSheet, Text } from "react-native";
import { useAvatar } from "@bytesized/shared/app/prefs";
import type { Avatar } from "@bytesized/shared/avatar";
import { CANVAS } from "@bytesized/shared/copy/tokens";
import { useCalm } from "~/platform";
import { settle } from "~/ui/settle";
import Character from "./Character";

/**
 * The first thing on screen. It starts as an exact copy of the system's splash screen, so the change from one to the other cannot be seen.
 * A small phone drops frames when it builds pages while something moves, so the two take turns: the pictures are painted, then they move while the exams are read
 * from storage, then the app is built behind a picture that stands still, and only then does it fade. All movement runs on React Native's native driver: it only moves
 * boxes that are already painted, and needs neither the app's own thread nor a new layout. See "Opening" in docs/mobile-app.md.
 */
export const MS = 1300; const OUT = 220, BEAT = 800;
/** Whatever happens, the app is built after this long. */
export const LIMIT = 6000;
const EMBLEM = 160, HERO = 124, RING = 232; const FAINT = 0.006; // painted, yet not visible on this background. A picture at 0 would be painted only when it appears, in the middle of the movement

// ---------- the movement, as plain functions of time from 0 to 1 ----------
const clamp = (v: number) => Math.max(0, Math.min(1, v)); const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const soft = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), out = (t: number) => 1 - (1 - t) ** 3, over = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
/** Three hops from the side to the middle, each lower than the last. */
const HOPS = [[0.16, 0.36, 40], [0.36, 0.56, 34], [0.56, 0.74, 26]] as const; const hop = (t: number) => { const h = HOPS.find(([a, b]) => t >= a && t < b); return h ? { h: h[2], at: part(t, h[0], h[1]) } : null; };
export const MOVES = {
  emblemY: (t: number) => 5 * Math.sin(Math.PI * part(t, 0, 0.1)) - 74 * soft(part(t, 0.08, 0.3)) + 5 * Math.sin(Math.PI * part(t, 0.74, 0.9)), emblemSize: (t: number) => 1 - 0.14 * soft(part(t, 0.08, 0.3)),
  heroX: (t: number) => t < 0.1 ? 0 : -270 * (1 - part(t, 0.16, 0.74)), heroY: (t: number) => { const h = hop(t); return h ? -h.h * 4 * h.at * (1 - h.at) : 0; }, heroTall: (t: number) => { const h = hop(t); return h ? 1 + 0.07 * Math.sin(Math.PI * h.at) - 0.1 * (1 - part(h.at, 0, 0.16)) - 0.1 * part(h.at, 0.86, 1) : t < 0.74 ? 1 : 1 - 0.1 * Math.cos(part(t, 0.74, 0.94) * Math.PI * 1.5) * (1 - part(t, 0.74, 0.94)); }, heroTurn: (t: number) => 7 * (1 - part(t, 0.6, 0.74)),
  hero: (t: number) => (t <= 0 || t >= 0.74 ? FAINT : t < 0.15 ? 0 : 1), cheer: (t: number) => (t >= 0.74 ? 1 : FAINT), nameY: (t: number) => 18 * (1 - over(part(t, 0.7, 0.92))), name: (t: number) => Math.max(FAINT, out(part(t, 0.7, 0.86))),
};
const STEPS = 78; const INPUT = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS); // one point per frame at 60 a second
const along = (p: Animated.Value, f: (t: number) => number, unit?: "deg") => p.interpolate({ inputRange: INPUT, outputRange: INPUT.map(t => (unit ? `${f(t).toFixed(3)}deg` : f(t))) as number[], extrapolate: "clamp" });
const ring = (p: Animated.Value, from: number, to: number) => { const mid = from + (to - from) * 0.12; return { opacity: p.interpolate({ inputRange: [from, mid, to], outputRange: [0, 0.65, 0], extrapolate: "clamp" }), transform: [{ scale: p.interpolate({ inputRange: [from, to], outputRange: [0.16, 1], extrapolate: "clamp" }) }] }; };

/** Drawn once and never again: nothing in here listens to the app. */
const Scene = memo(function Scene({ p, wait, calm, look, onPainted }: { p: Animated.Value; wait: Animated.Value; calm: boolean; look: Avatar; onPainted: () => void }) {
  const [m] = useState(() => ({ rings: [ring(p, 0.12, 0.5), ring(p, 0.26, 0.66), ring(wait, 0, 1)], emblem: { transform: [{ translateY: along(p, MOVES.emblemY) }, { scale: along(p, MOVES.emblemSize) }] }, name: { opacity: along(p, MOVES.name), transform: [{ translateY: along(p, MOVES.nameY) }] },
    hero: { transform: [{ translateX: along(p, MOVES.heroX) }, { translateY: along(p, MOVES.heroY) }, { rotate: along(p, MOVES.heroTurn, "deg") }, { scaleY: along(p, MOVES.heroTall) }] }, come: { opacity: along(p, MOVES.hero) }, cheer: { opacity: along(p, MOVES.cheer) } }));
  return <><Animated.View style={[styles.emblem, !calm && m.emblem]}>{!calm && m.rings.map((r, i) => <Animated.View key={i} style={[styles.ring, r]} />)}<Image fadeDuration={0} onLoadEnd={onPainted} onError={onPainted} source={require("../../assets/splash.png")} style={{ width: EMBLEM, height: EMBLEM }} /></Animated.View>
    {!calm && <Animated.View style={[styles.hero, m.hero]}><Animated.View style={[styles.pose, m.come]}><Character still look={look} size={HERO} mood="idle" disc={CANVAS} /></Animated.View><Animated.View style={[styles.pose, m.cheer]}><Character still look={look} size={HERO} act="cheer" mood="hyped" disc={CANVAS} /></Animated.View></Animated.View>}
    <Animated.View style={[styles.name, !calm && m.name]}><Text allowFontScaling={false} style={styles.word}>ByteSized</Text></Animated.View></>;
});

/** `ready` says that everything the pages need is in memory. onBuild lets the app draw its pages, onDone takes this away. */
export default function Launch({ ready, fonts, onShown, onBuild, onDone }: { ready: boolean; fonts: boolean; onShown: () => Promise<unknown>; onBuild: () => void; onDone: () => void }) {
  const calm = useCalm(); const look = useAvatar(); const [p] = useState(() => new Animated.Value(0)), [wait] = useState(() => new Animated.Value(0)), [gone] = useState(() => new Animated.Value(1));
  const [picture, setPicture] = useState(false); const [late, setLate] = useState(false); const [played, setPlayed] = useState(false); const [painted] = useState(() => () => setPicture(true)); const now = useRef(ready); now.current = ready; const go = picture || late; // the name needs its font before it is painted
  useEffect(() => { const t = setTimeout(() => setLate(true), 700); return () => clearTimeout(t); }, []);
  // 1. Everything is painted under the system's splash screen. It goes once the phone has caught up, and only then does anything move.
  useEffect(() => { if (!go) return; let live = true; void settle(400).then(onShown).catch(() => {}).then(() => settle(200)).then(() => { if (!live) return; if (calm) setPlayed(true); else Animated.timing(p, { toValue: 1, duration: MS, easing: Easing.linear, useNativeDriver: true }).start(() => { if (live) setPlayed(true); }); }); return () => { live = false; }; }, [go]); // eslint-disable-line react-hooks/exhaustive-deps -- it starts once
  // 2. The signal goes on while the exams are still being read. 3. Then the pages are built while nothing moves. 4. The phone catches up, the page's own entrance passes unseen, and the picture fades.
  useEffect(() => { if (!played) return; let live = true; let again: ReturnType<typeof setTimeout> | undefined;
    const build = () => { onBuild(); void Promise.all([settle(1500), new Promise(f => setTimeout(f, 300))]).then(() => { if (live) Animated.timing(gone, { toValue: 0, duration: OUT, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => { if (live) onDone(); }); }); };
    const look = () => { if (!live) return; if (now.current) return build(); if (calm) { again = setTimeout(look, 60); return; } wait.setValue(0); Animated.timing(wait, { toValue: 1, duration: BEAT, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(look); }; look(); return () => { live = false; clearTimeout(again); }; }, [played]); // eslint-disable-line react-hooks/exhaustive-deps -- it plays once
  return <Animated.View accessible accessibilityLabel="Opening ByteSized" style={[StyleSheet.absoluteFill, { backgroundColor: CANVAS, opacity: gone }]}>{(fonts || late) && <Scene p={p} wait={wait} calm={calm} look={look} onPainted={painted} />}</Animated.View>;
}
const middle = { position: "absolute", left: "50%", top: "50%" } as const;
const styles = StyleSheet.create({
  emblem: { ...middle, width: EMBLEM, height: EMBLEM, marginLeft: -EMBLEM / 2, marginTop: -EMBLEM / 2 }, ring: { position: "absolute", left: (EMBLEM - RING) / 2, top: 28 - RING / 2, width: RING, height: RING, borderRadius: RING / 2, borderWidth: 4, borderColor: "#35d0dc" },
  hero: { ...middle, width: HERO, height: HERO, marginLeft: -HERO / 2, marginTop: 4, transformOrigin: "bottom" }, pose: { position: "absolute", left: 0, top: 0 }, name: { ...middle, width: 280, marginLeft: -140, marginTop: 144, alignItems: "center" }, word: { fontSize: 34, lineHeight: 42, color: "#edf3f7", fontFamily: "Condensed-700" },
});
