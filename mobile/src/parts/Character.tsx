import { createContext, Fragment, isValidElement, memo, type ReactElement, type ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, type SharedValue, useAnimatedStyle, useFrameCallback, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { Behind, Eyewear, Face, Frame, Gear, Head, ln, O, Prop, Scene, TINT, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";
import type { Avatar } from "@bytesized/shared/avatar";
import { useCalm } from "~/platform";
import { boundsOf } from "~/ui/bounds";
import { type Seat, useColor } from "~/ui/kit";
import { frameAt, motionOf, type Motion, type Setting } from "~/ui/motion";
import { useMoving } from "~/ui/rest";
export { HOSTS, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";

/**
 * Draws the shared characters with native layers. The drawing is the web app's own, element for element. Android repaints a whole picture when anything
 * inside it changes, so a part that moves gets a picture of its own, painted once, and only the box around it moves, on the UI thread.
 */
type P = Record<string, any>; const EDGE = 12, SPAN = 144; // the picture's own units: 120 for the drawing and a margin around it
const Clock = createContext<{ clock: SharedValue<number>; gx: SharedValue<number>; gy: SharedValue<number>; /** Points per unit. */ u: number } | null>(null);
const FILL: ViewStyle = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 };
/** Turn, move and stretch around a pivot, in the order CSS applies them. */
function Part({ m, box, children }: { m: Motion; box: readonly number[]; children: ReactNode }) {
  const { clock, u } = useContext(Clock)!; const fades = m.frames.some(f => f.o !== undefined); const origin = [(box[0] + (box[2] - box[0]) * m.ox + EDGE) * u, (box[1] + (box[3] - box[1]) * m.oy + EDGE) * u, 0];
  const style = useAnimatedStyle(() => { const f = frameAt(m, clock.value); const transform = [{ rotate: `${f[0]}deg` }, { translateX: f[1] * u }, { translateY: f[2] * u }, { scaleX: f[3] }, { scaleY: f[4] }]; return fades ? { transform, opacity: f[5] } : { transform }; });
  return <Animated.View style={[FILL, { transformOrigin: origin }, style]}>{children}</Animated.View>;
}
/** Eyes that follow the last touch. */
function Gaze({ children }: { children: ReactNode }) { const { gx, gy, u } = useContext(Clock)!; const style = useAnimatedStyle(() => ({ transform: [{ translateX: gx.value * u }, { translateY: gy.value * u }] })); return <Animated.View style={[FILL, style]}>{children}</Animated.View>; }

const TAGS: Record<string, any> = { g: G, path: Path, circle: Circle, ellipse: Ellipse, rect: Rect, text: SvgText };
const LIVE = /\b(who|head|look|blink|sway|hang|glow|scan|float|spot|burst-lines|foot|tick|dash|thought|beat)\b/;
type Paint = { stage: string; edge: string }; type How = { set: Setting; paint: Paint; hangs: { n: number } };
const open = (props: P, paint: Paint) => { const { className = "", style, children, paintOrder, fontFamily, fontWeight, ...rest } = props; if (className.includes("fill-stage")) rest.fill = paint.stage; if (className.includes("stroke-edge")) rest.stroke = paint.edge; return { names: className as string, style, children, rest }; };
/** Turns the shared elements into native ones, looking through components, lists and fragments. */
function draw(node: ReactNode, paint: Paint, key?: string | number): ReactNode {
  if (Array.isArray(node)) return node.map((x, i) => draw(x, paint, i)); if (!isValidElement(node)) return null; const { type, props } = node as ReactElement<P>; const id = node.key ?? key;
  if (type === Fragment) return <Fragment key={id}>{draw(props.children, paint)}</Fragment>; if (typeof type === "function") return <Fragment key={id}>{draw((type as (p: P) => ReactNode)(props), paint)}</Fragment>;
  const { children, rest } = open(props, paint); const Tag = TAGS[type as string];
  if (type === "text") { const text = { ...rest, fontFamily: "Condensed-700" }; return <G key={id}><SvgText {...text} strokeWidth={rest.strokeWidth} strokeLinejoin="round">{children}</SvgText><SvgText {...text} stroke="none">{children}</SvgText></G>; } // the outline first, then the letter over it
  return <Tag key={id} {...rest}>{typeof children === "string" ? children : draw(children, paint)}</Tag>;
}
/** Layers from back to front: still art, or something that moves with layers of its own. No motion means it follows the gaze. */
type Layer = { art: ReactNode[]; boxes: (readonly number[])[] } | { m: Motion | null; box: readonly number[]; inside: Layer[] };
const alive = (node: ReactNode): boolean => { if (Array.isArray(node)) return node.some(alive); if (!isValidElement(node)) return false; const { type, props } = node as ReactElement<P>; return typeof type === "function" ? alive((type as (p: P) => ReactNode)(props)) : LIVE.test(props.className ?? "") || alive(props.children); };
function cut(node: ReactNode, how: How, wrap: (x: ReactNode) => ReactNode = x => x): Layer[] {
  const still = (x: ReactNode): Layer[] => [{ art: [wrap(draw(x, how.paint))], boxes: [boundsOf(x) ?? []].filter(b => b.length) }];
  if (Array.isArray(node)) return pack(node.flatMap(x => cut(x, how, wrap))); if (!isValidElement(node)) return []; const { type, props } = node as ReactElement<P>;
  if (type === Fragment) return cut(props.children, how, wrap); if (typeof type === "function") return cut((type as (p: P) => ReactNode)(props), how, wrap); if (!alive(node)) return still(node);
  const { names: plain, style, children, rest } = open(props, how.paint); const inside = (): Layer[] => (type === "g" && alive(children) ? cut(children, how, x => wrap(<G {...rest}>{x}</G>)) : still(node)); if (!LIVE.test(plain)) return inside();
  const names = plain.split(" ").includes("hang") && how.hangs.n++ ? `${plain} second` : plain; const m = motionOf(names, how.set, style?.animationDelay ? parseFloat(style.animationDelay) * 1000 : 0);
  return m || names.split(" ").includes("look") ? [{ m, box: boundsOf(node) ?? [0, 0, 120, 120], inside: inside() }] : inside();
}
const meet = (a: readonly number[], b: readonly number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
/** Fewer pictures for the same drawing: still art in a row becomes one, and two eyes that follow the gaze share one, unless what lies between them covers the first, as a heavy lid does. */
function pack(all: Layer[]): Layer[] {
  const out: Layer[] = []; const gaze = (l?: Layer) => (l && "inside" in l && !l.m ? l : null);
  for (const l of all) {
    const last = out[out.length - 1], under = out[out.length - 2]; if ("art" in l && last && "art" in last) { last.art.push(...l.art); last.boxes.push(...l.boxes); continue; }
    if (gaze(l) && last && "art" in last && gaze(under) && !last.boxes.some(b => meet(b, gaze(under)!.box))) { const eyes = gaze(under)!; const below = out[out.length - 3]; out.length -= 2; if (below && "art" in below) { below.art.push(...last.art); below.boxes.push(...last.boxes); } else out.push(last); out.push({ ...eyes, inside: pack([...eyes.inside, ...gaze(l)!.inside]) }); continue; }
    out.push("art" in l ? { art: [...l.art], boxes: [...l.boxes] } : l);
  }
  return out;
}
const Sheet = ({ size, box, children }: { size: number; box: string; children: ReactNode }) => <Svg width={size} height={size} viewBox={box} style={FILL}>{children}</Svg>;
const show = (layers: Layer[], size: number, box: string): ReactNode => layers.map((l, i) => "art" in l ? <Sheet key={i} size={size} box={box}>{l.art.map((x, j) => <Fragment key={j}>{x}</Fragment>)}</Sheet> : l.m ? <Part key={i} m={l.m} box={l.box}>{show(l.inside, size, box)}</Part> : <Gaze key={i}>{show(l.inside, size, box)}</Gaze>);

const lookers = new Set<(x: number, y: number) => void>();
/** The app's root tells every character on screen where the last touch was. */
export const lookAt = (x: number, y: number) => lookers.forEach(f => f(x, y));
type Props = { act?: Act; /** Which of its two dances a character does. */ turn?: number; look: Avatar; mood?: Mood; size?: number; label?: string; feat?: Feat; /** A still picture, for lists and shared images. */ still?: boolean; /** The disc behind it, where the page has its own colors. */ disc?: string; style?: StyleProp<ViewStyle> };
/** Decorative by default. Pass a label only where the character says something the text does not. */
export default memo(function Character({ look, mood = "idle", size = 96, label, feat = null, act, turn = 0, still, disc, style }: Props) {
  const calm = useCalm(); const small = size < 48; const live = !small && !calm && !still; const color = useColor(); const stage = disc ?? color("stage"), edge = color("edge"); const t = TINT[look.tint]; const c = look.tint === "amber" ? TINT.cobalt[0] : TINT.amber[0]; // gear always stands out from the body
  const clock = useSharedValue(0), late = useSharedValue(0), gx = useSharedValue(0), gy = useSharedValue(0); const wide = size * 1.2, view = small ? "0 -10 120 120" : `${-EDGE} ${-EDGE} ${SPAN} ${SPAN}`; const values = useMemo(() => ({ clock, gx, gy, u: wide / SPAN }), [clock, gx, gy, wide]); const seat = useRef<Seat>(null); const awake = useRef(false);
  const step = act || mood === "hyped" || mood === "surprised" ? 14 : 30; // slow breathing looks the same at 30 pictures a second and costs a third of it on a 90 Hz screen
  const run = useFrameCallback(f => { late.value += Math.min(100, f.timeSincePreviousFrame ?? 0); if (late.value >= step) { clock.value += late.value; late.value = 0; } }, false); useEffect(() => { clock.value = 0; }, [mood, act, clock]); useMoving(live, on => { awake.current = on; run.setActive(on); });
  useEffect(() => { if (!live) return; const f = (x: number, y: number) => { if (awake.current) seat.current?.measureInWindow((l, top, w, h) => { const dx = x - l - w / 2, dy = y - top - h * 0.42; const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 160); gx.value = withTiming((dx / d) * 3.4 * k, { duration: 140 }); gy.value = withTiming((dy / d) * 2.8 * k, { duration: 140 }); }); }; lookers.add(f); return () => { lookers.delete(f); }; }, [live, gx, gy]);
  const art = useMemo(() => { const all = <>
    <circle cx="60" cy={small ? 50 : 64} r={small ? 50 : 52} className="fill-stage" /><Frame kind={look.frame} small={small} />{!small && <ellipse cx="60" cy="117" rx="28" ry="3" fill={O} opacity={0.35} className="spot" />}
    {act && live && <Scene act={act} />}<g className="who">{(!small || look.kind === "tortoise") && <Behind kind={look.kind} t={t} mood={mood} />}
      <g className="head"><Head kind={look.kind} t={t} /><Face kind={look.kind} mood={mood} lid={look.kind === "tortoise" ? "#93b574" : t[1]} /><Eyewear kind={look.eyewear} on={look.kind} c={c} /><Gear kind={look.gear} on={look.kind} c={c} /></g>
      {look.gear === "badge" && <g className="part hang"><path d="m50 76 10 13 10-13" fill="none" stroke={O} strokeWidth={2.5} /><rect {...ln} strokeWidth={2.5} x="51" y="88" width="18" height="15" rx="3" fill="#fff" /><path d="M55 93h10M55 98h6" stroke={t[1]} strokeWidth={2} strokeLinecap="round" /></g>}{!small && !act && <Prop mood={mood} />}</g>
  </>; const paint = { stage, edge }; return show(live ? cut(all, { set: { mood, act, kind: look.kind, alt: turn % 2 === 1 }, paint, hangs: { n: 0 } }) : [{ art: [draw(all, paint)], boxes: [] }], wide, view); }, [wide, view, look, mood, act, turn, small, live, stage, edge, t, c]);
  const y = useSharedValue(0), r = useSharedValue(0), sy = useSharedValue(1);
  useEffect(() => { if (!feat || calm) return; const ease = (d: number) => ({ duration: d, easing: Easing.out(Easing.quad) });
    if (feat === "hop") { y.value = withRepeat(withSequence(withTiming(-size * 0.11, ease(235)), withTiming(0, ease(285))), 2); } else if (feat === "spin") r.value = withSequence(withTiming(360, ease(640)), withTiming(0, { duration: 0 }));
    else if (feat === "peek") { y.value = withSequence(withTiming(size * 0.38, ease(250)), withTiming(size * 0.38, { duration: 150 }), withTiming(0, ease(320))); sy.value = withSequence(withTiming(0.9, ease(250)), withTiming(1, ease(470))); } else r.value = withRepeat(withSequence(withTiming(-7, { duration: 45 }), withTiming(7, { duration: 90 }), withTiming(0, { duration: 45 })), 4);
    return () => { [y, r, sy].forEach(cancelAnimation); y.value = 0; r.value = 0; sy.value = withSpring(1); }; }, [feat, calm, size, y, r, sy]);
  const trick = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${r.value}deg` }, { scaleY: sy.value }] }));
  return <View ref={seat} collapsable={false} accessible={!!label} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} importantForAccessibility={label ? "yes" : "no-hide-descendants"} accessibilityElementsHidden={!label} pointerEvents="none" style={[{ width: size, height: size, flexShrink: 0 }, style]}>
    <Animated.View style={[{ overflow: "visible" }, trick]}><Clock.Provider value={values}><View style={{ width: wide, height: wide, marginLeft: -size * 0.1, marginTop: -size * 0.1, marginBottom: -size * 0.1 }}>{art}</View></Clock.Provider></Animated.View></View>; // the picture is a little larger than its seat, so a hop or a thought is never cut off
});
