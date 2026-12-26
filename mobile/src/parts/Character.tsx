import { cloneElement, createContext, Fragment, isValidElement, memo, type ReactElement, type ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, type SharedValue, useAnimatedProps, useAnimatedStyle, useFrameCallback, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { Behind, Eyewear, Face, Frame, Gear, Head, ln, O, Prop, Scene, TINT, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";
import type { Avatar } from "@bytesized/shared/avatar";
import { useCalm } from "~/platform";
import { boundsOf } from "~/ui/bounds";
import { type Seat, useColor } from "~/ui/kit";
import { frameAt, motionOf, type Motion, type Setting } from "~/ui/motion";
export { HOSTS, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";

/**
 * Draws the shared characters with native layers. The drawing is the web app's own, element for element. Parts that move there with CSS
 * move here with one clock per character, on the UI thread, so a busy screen never makes them stutter.
 */
const Moving = Animated.createAnimatedComponent(G); type P = Record<string, any>;
const Clock = createContext<{ clock: SharedValue<number>; gx: SharedValue<number>; gy: SharedValue<number> } | null>(null);
/** Turn, move and stretch around a pivot, as one matrix. The native side takes numbers, and a browser takes the same as text. */
const place = (f: readonly [number, number, number, number, number, number], px: number, py: number) => { "worklet"; const r = (f[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); const a = c * f[3], b = s * f[3], d = -s * f[4], e = c * f[4]; const x = px + c * f[1] - s * f[2] - a * px - d * py, y = py + s * f[1] + c * f[2] - b * px - e * py; const m = [a, b, d, e, x, y]; return (Platform.OS === "web" ? { transform: `matrix(${m.join(" ")})`, opacity: f[5] } : { matrix: m, opacity: f[5] }) as object; };
function Part({ m, box, children }: { m: Motion; box: readonly number[]; children: ReactNode }) { const { clock } = useContext(Clock)!; const px = box[0] + (box[2] - box[0]) * m.ox, py = box[1] + (box[3] - box[1]) * m.oy; const animatedProps = useAnimatedProps(() => place(frameAt(m, clock.value), px, py)); return <Moving animatedProps={animatedProps}>{children}</Moving>; }
/** Eyes that follow the last touch. */
function Gaze({ children }: { children: ReactNode }) { const { gx, gy } = useContext(Clock)!; const animatedProps = useAnimatedProps(() => place([0, gx.value, gy.value, 1, 1, 1], 0, 0)); return <Moving animatedProps={animatedProps}>{children}</Moving>; }

const TAGS: Record<string, any> = { g: G, path: Path, circle: Circle, ellipse: Ellipse, rect: Rect, text: SvgText };
const LIVE = /\b(who|head|look|blink|sway|hang|glow|scan|float|spot|burst-lines|foot|tick|dash|thought|beat)\b/;
type Paint = { stage: string; edge: string }; type How = { set: Setting; live: boolean; paint: Paint; hangs: { n: number } };
/** Turns the shared elements into native ones, looking through components, lists and fragments. */
function draw(node: ReactNode, how: How, key?: string | number): ReactNode {
  if (Array.isArray(node)) return node.map((x, i) => draw(x, how, i)); if (!isValidElement(node)) return null; const { type, props } = node as ReactElement<P>; const id = node.key ?? key;
  if (type === Fragment) return <Fragment key={id}>{draw(props.children, how)}</Fragment>; if (typeof type === "function") return <Fragment key={id}>{draw((type as (p: P) => ReactNode)(props), how)}</Fragment>;
  const { className = "", style, children, paintOrder, fontFamily, fontWeight, ...rest } = props; if (className.includes("fill-stage")) rest.fill = how.paint.stage; if (className.includes("stroke-edge")) rest.stroke = how.paint.edge;
  const Tag = TAGS[type as string]; let out: ReactNode;
  if (type === "text") { const text = { ...rest, fontFamily: "Condensed-700" }; out = <G><SvgText {...text} strokeWidth={rest.strokeWidth} strokeLinejoin="round">{children}</SvgText><SvgText {...text} stroke="none">{children}</SvgText></G>; } // the outline first, then the letter over it
  else out = <Tag {...rest}>{typeof children === "string" ? children : draw(children, how)}</Tag>;
  if (how.live && LIVE.test(className)) {
    const names = className.split(" ").includes("hang") && how.hangs.n++ ? `${className} second` : className; const m = motionOf(names, how.set, style?.animationDelay ? parseFloat(style.animationDelay) * 1000 : 0);
    if (names.split(" ").includes("look") && !m) out = <Gaze>{out}</Gaze>; else if (m) out = <Part m={m} box={boundsOf(node) ?? [0, 0, 120, 120]}>{out}</Part>;
  }
  return cloneElement(out as ReactElement, { key: id });
}

const lookers = new Set<(x: number, y: number) => void>();
/** The app's root tells every character on screen where the last touch was. */
export const lookAt = (x: number, y: number) => lookers.forEach(f => f(x, y));
type Props = { act?: Act; /** Which of its two dances a character does. */ turn?: number; look: Avatar; mood?: Mood; size?: number; label?: string; feat?: Feat; /** A still picture, for lists and shared images. */ still?: boolean; /** The disc behind it, where the page has its own colors. */ disc?: string; style?: StyleProp<ViewStyle> };
/** Decorative by default. Pass a label only where the character says something the text does not. */
export default memo(function Character({ look, mood = "idle", size = 96, label, feat = null, act, turn = 0, still, disc, style }: Props) {
  const calm = useCalm(); const small = size < 48; const live = !small && !calm && !still; const color = useColor(); const stage = disc ?? color("stage"), edge = color("edge"); const t = TINT[look.tint]; const c = look.tint === "amber" ? TINT.cobalt[0] : TINT.amber[0]; // gear always stands out from the body
  const clock = useSharedValue(0), gx = useSharedValue(0), gy = useSharedValue(0); const values = useMemo(() => ({ clock, gx, gy }), [clock, gx, gy]); const seat = useRef<Seat>(null);
  const run = useFrameCallback(f => { clock.value += f.timeSincePreviousFrame ?? 0; }, false); useEffect(() => { clock.value = 0; run.setActive(live); return () => run.setActive(false); }, [live, mood, act, run, clock]);
  useEffect(() => { if (!live) return; const f = (x: number, y: number) => seat.current?.measureInWindow((l, top, w, h) => { const dx = x - l - w / 2, dy = y - top - h * 0.42; const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 160); gx.value = withTiming((dx / d) * 3.4 * k, { duration: 140 }); gy.value = withTiming((dy / d) * 2.8 * k, { duration: 140 }); }); lookers.add(f); return () => { lookers.delete(f); }; }, [live, gx, gy]);
  const art = useMemo(() => draw(<>
    <circle cx="60" cy={small ? 50 : 64} r={small ? 50 : 52} className="fill-stage" /><Frame kind={look.frame} small={small} />{!small && <ellipse cx="60" cy="117" rx="28" ry="3" fill={O} opacity={0.35} className="spot" />}
    {act && live && <Scene act={act} />}<g className="who">{(!small || look.kind === "tortoise") && <Behind kind={look.kind} t={t} mood={mood} />}
      <g className="head"><Head kind={look.kind} t={t} /><Face kind={look.kind} mood={mood} lid={look.kind === "tortoise" ? "#93b574" : t[1]} /><Eyewear kind={look.eyewear} on={look.kind} c={c} /><Gear kind={look.gear} on={look.kind} c={c} /></g>
      {look.gear === "badge" && <g className="part hang"><path d="m50 76 10 13 10-13" fill="none" stroke={O} strokeWidth={2.5} /><rect {...ln} strokeWidth={2.5} x="51" y="88" width="18" height="15" rx="3" fill="#fff" /><path d="M55 93h10M55 98h6" stroke={t[1]} strokeWidth={2} strokeLinecap="round" /></g>}{!small && !act && <Prop mood={mood} />}</g>
  </>, { set: { mood, act, kind: look.kind, alt: turn % 2 === 1 }, live, paint: { stage, edge }, hangs: { n: 0 } }), [look, mood, act, turn, small, live, stage, edge, t, c]);
  const y = useSharedValue(0), r = useSharedValue(0), sy = useSharedValue(1);
  useEffect(() => { if (!feat || calm) return; const ease = (d: number) => ({ duration: d, easing: Easing.out(Easing.quad) });
    if (feat === "hop") { y.value = withRepeat(withSequence(withTiming(-size * 0.11, ease(235)), withTiming(0, ease(285))), 2); } else if (feat === "spin") r.value = withSequence(withTiming(360, ease(640)), withTiming(0, { duration: 0 }));
    else if (feat === "peek") { y.value = withSequence(withTiming(size * 0.38, ease(250)), withTiming(size * 0.38, { duration: 150 }), withTiming(0, ease(320))); sy.value = withSequence(withTiming(0.9, ease(250)), withTiming(1, ease(470))); } else r.value = withRepeat(withSequence(withTiming(-7, { duration: 45 }), withTiming(7, { duration: 90 }), withTiming(0, { duration: 45 })), 4);
    return () => { [y, r, sy].forEach(cancelAnimation); y.value = 0; r.value = 0; sy.value = withSpring(1); }; }, [feat, calm, size, y, r, sy]);
  const trick = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${r.value}deg` }, { scaleY: sy.value }] }));
  return <View ref={seat} collapsable={false} accessible={!!label} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} importantForAccessibility={label ? "yes" : "no-hide-descendants"} accessibilityElementsHidden={!label} pointerEvents="none" style={[{ width: size, height: size, flexShrink: 0 }, style]}>
    <Animated.View style={[{ overflow: "visible" }, trick]}><Clock.Provider value={values}><Svg width={size * 1.2} height={size * 1.2} viewBox={small ? "0 -10 120 120" : "-12 -12 144 144"} style={{ marginLeft: -size * 0.1, marginTop: -size * 0.1, marginBottom: -size * 0.1 }}>{art}</Svg></Clock.Provider></Animated.View></View>; // the picture is a little larger than its seat, so a hop or a thought is never cut off
});
