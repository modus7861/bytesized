import { router, type Href } from "expo-router";
import { tick } from "~/ui/touch";
import { Children, type ComponentRef, createContext, createElement, memo, type ReactNode, type Ref, useContext, useEffect, useMemo } from "react";
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View, type AccessibilityProps, type LayoutChangeEvent, type ScrollViewProps, type StyleProp, type TextInputProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { PATHS, type IconName } from "@bytesized/shared/art/icons";
import type { Token } from "@bytesized/shared/copy/tokens";
import { DARK, LIGHT } from "@bytesized/shared/copy/tokens";
import { useCalm, useThemeName } from "~/platform";
import { scrollRest } from "./rest";
import { textStyle, tw, type Env } from "./tw";

export type { IconName };
export type Seat = ComponentRef<typeof View>; export type Input = ComponentRef<typeof TextInput>; export type Scroller = ComponentRef<typeof ScrollView>;
/** From 768 points wide, as on the web: tablets get wider margins and side-by-side parts. */
const Around = createContext<Env>({ light: false, wide: false }); export const useEnv = () => useContext(Around); // asked once at the root: a page has hundreds of parts, and each one listening to the window on its own is slow
function EnvRoot({ children }: { children: ReactNode }) { const light = useThemeName() === "light"; const wide = useWindowDimensions().width >= 768; return createElement(Around.Provider, { value: useMemo(() => ({ light, wide }), [light, wide]) }, children); }
export const useColor = () => { const { light } = useEnv(); return (t: Token) => (light ? LIGHT : DARK)[t]; };
/** Text settings travel down through boxes, as they do on the web, so a badge colors its own words and icon. */
const Ink = createContext<Record<string, unknown>>({ family: "sans", weight: 400, fontSize: 16, lineHeight: 24 });
const InkStart = ({ children }: { children: ReactNode }) => { const color = useColor()("ink"); return createElement(Ink.Provider, { value: useMemo(() => ({ family: "sans", weight: 400, fontSize: 16, lineHeight: 24, color }), [color]) }, children); };
export const InkRoot = ({ children }: { children: ReactNode }) => <EnvRoot><InkStart>{children}</InkStart></EnvRoot>;
function useInk(names: string) { const env = useEnv(); const up = useContext(Ink); const look = tw(names, env); const own = Object.keys(look.text).length > 0; const ink = useMemo(() => { if (!own) return up; const next = { ...up, ...look.text }; if ("fontSize" in look.text && !("leading" in look.text)) delete next.leading; return next; }, [up, look, own]); return { box: look.box as ViewStyle, ink }; }
/** Bare words inside a box become text. Words that sit side by side stay one text, so a sentence is never cut into pieces. */
const words = (kids: ReactNode) => { const out: ReactNode[] = []; let run = ""; const flush = () => { if (run) out.push(<T key={`t${out.length}`}>{run}</T>); run = ""; }; for (const k of Children.toArray(kids)) if (typeof k === "string" || typeof k === "number") run += k; else { flush(); out.push(k); } flush(); return out; };

type Base = { c?: string; style?: StyleProp<ViewStyle>; children?: ReactNode };
export type VProps = Omit<ViewProps, "style" | "children"> & Base & { ref?: Ref<Seat> };
export function V({ c = "", style, children, ...rest }: VProps) { const { box, ink } = useInk(c); return <Ink.Provider value={ink}><View {...rest} style={[box, style]}>{words(children)}</View></Ink.Provider>; } // always the same shape: a box whose class names change must not be built again
/** A row, the most common box of all. */
export const Row = ({ c = "", ...p }: VProps) => <V c={`flex-row items-center ${c}`} {...p} />;
export type TProps = { c?: string; style?: StyleProp<TextStyle>; children?: ReactNode; numberOfLines?: number; selectable?: boolean; onPress?: () => void } & AccessibilityProps;
export function T({ c = "", style, children, ...rest }: TProps) { const { box, ink } = useInk(c); const text = <Text maxFontSizeMultiplier={1.6} {...rest} style={[textStyle(ink) as TextStyle, box as TextStyle, style]}>{children}</Text>; return typeof children === "string" || typeof children === "number" ? text : <Ink.Provider value={ink}>{text}</Ink.Provider>; }
export const H1 = (p: TProps) => <T accessibilityRole="header" {...p} c={`title ${p.c ?? ""}`} />;
export const H2 = (p: TProps) => <T accessibilityRole="header" {...p} c={`heading ${p.c ?? ""}`} />;

const Touch = Animated.createAnimatedComponent(Pressable);
export type PressProps = Base & AccessibilityProps & { onPress?: () => void; onLongPress?: () => void; disabled?: boolean; onLayout?: (e: LayoutChangeEvent) => void; ref?: Ref<Seat>; still?: boolean; /** How wide the touch area reaches past the edge. */ slop?: number };
/** Anything that can be tapped. It shrinks a little under the finger, on the UI thread, and gives a light tick. */
export function Press({ c = "", style, children, onPress, still, slop, disabled, ...rest }: PressProps) {
  const { box, ink } = useInk(c); const calm = useCalm(); const k = useSharedValue(1); const give = useAnimatedStyle(() => ({ transform: [{ scale: k.value }] }));
  return <Ink.Provider value={ink}><Touch accessibilityRole="button" {...rest} accessibilityState={{ disabled, ...rest.accessibilityState }} disabled={disabled} hitSlop={slop} onPressIn={() => { if (!still && !calm) k.value = withTiming(0.96, { duration: 60 }); }} onPressOut={() => { k.value = withTiming(1, { duration: 160 }); }} onPress={onPress && (() => { tick(); onPress(); })} style={[box, style, give]}>{words(children)}</Touch></Ink.Provider>;
}
const TABS = /^\/(home|map|recall|almanac|squad|account)(\?|$)/;
/** Opens a page of the app. "navigate" to one of the main pages goes back down to it, so the pages never pile up. */
export const go = (to: string, how: "push" | "replace" | "navigate" = "push") => { if (how === "navigate" && TABS.test(to) && router.canDismiss()) router.dismissTo(to as Href); else router[how](to as Href); };
type BtnProps = Omit<PressProps, "children"> & { children?: ReactNode; to?: string; replace?: boolean };
export function Btn({ c = "", to, replace, onPress, disabled, ...p }: BtnProps) { return <Press accessibilityRole={to ? "link" : "button"} {...p} disabled={disabled} c={`btn ${c} ${disabled ? "btn-off" : ""}`} onPress={to ? () => { onPress?.(); go(to, replace ? "replace" : "push"); } : onPress} />; }
export const Link = ({ c = "", to, onPress, ...p }: BtnProps) => <Press accessibilityRole="link" {...p} c={`link ${c}`} onPress={to ? () => { onPress?.(); go(to); } : onPress} />;

const px = (names: string) => { const m = /(?:^|\s)size-(?:\[(\d+)px\]|(\d+(?:\.\d+)?))/.exec(names); return m ? (m[1] ? Number(m[1]) : Number(m[2]) * 4) : 24; };
export const Icon = memo(function Icon({ name, c = "" }: { name: IconName; c?: string }) { const { box, ink } = useInk(c); const n = px(c); return <Svg accessible={false} width={n} height={n} viewBox="0 0 24 24" fill="none" stroke={ink.color as string} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={[{ flexShrink: 0 }, box]}><Path d={PATHS[name]} /></Svg>; });

export type FieldProps = Omit<TextInputProps, "style"> & { c?: string; bad?: boolean; ref?: Ref<Input> };
export function Field({ c = "", bad, ...rest }: FieldProps) { const { box, ink } = useInk(`field ${bad ? "border-coral" : ""} ${c}`); const color = useColor(); const { lineHeight: _h, ...font } = textStyle(ink) as TextStyle; return <TextInput maxFontSizeMultiplier={1.6} placeholderTextColor={color("muted")} selectionColor={color("primary")} keyboardAppearance={useEnv().light ? "light" : "dark"} {...rest} style={[box, font, { textAlignVertical: rest.multiline ? "top" : "center" }]} />; }

/** Things that arrive one after another. `i` is the place in line. */
export function Reveal({ i = 0, kind = "up", c = "", style, children }: Base & { i?: number; kind?: "up" | "fade" | "settle" }) { const { box, ink } = useInk(c); const calm = useCalm(); const enter = calm ? undefined : (kind === "up" ? FadeInDown.duration(420) : kind === "fade" ? FadeIn.duration(240) : ZoomIn.duration(240)).delay(Math.min(i, 6) * 55); return <Ink.Provider value={ink}><Animated.View entering={enter} style={[box, style]}>{words(children)}</Animated.View></Ink.Provider>; }
/** Two or more even columns that fall back to fewer on a narrow screen. */
export function Grid({ cols, wide = cols, gap = 12, children, c = "" }: { cols: number; wide?: number; gap?: number; children?: ReactNode; c?: string }) {
  const env = useEnv(); const n = env.wide ? wide : cols; const kids = Children.toArray(children); const rows: ReactNode[][] = []; for (let i = 0; i < kids.length; i += n) rows.push(kids.slice(i, i + n));
  return <V c={c} style={{ gap }}>{rows.map((r, i) => <View key={i} style={{ flexDirection: "row", gap, alignItems: "stretch" }}>{Array.from({ length: n }, (_, j) => <View key={j} style={{ flex: 1, minWidth: 0 }}>{r[j]}</View>)}</View>)}</V>;
}
/** A scrolling page, with room at the bottom for the bar that floats over it. */
export function Page({ children, wide, dock = 0, c = "", refresh, scroller, onScroll }: { children?: ReactNode; wide?: boolean; dock?: number; c?: string; refresh?: ScrollViewProps["refreshControl"]; scroller?: Ref<Scroller>; onScroll?: ScrollViewProps["onScroll"] }) {
  const safe = useSafeAreaInsets(); const color = useColor(); const env = useEnv();
  return <ScrollView {...scrollRest} ref={scroller} onScroll={onScroll} scrollEventThrottle={64} refreshControl={refresh} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets style={{ flex: 1, backgroundColor: color("canvas") }} contentContainerStyle={{ paddingBottom: safe.bottom + 32 + dock, paddingHorizontal: env.wide ? 40 : 16, paddingTop: env.wide ? 32 : 20 }}><V c={`w-full self-center gap-6 ${c}`} style={{ maxWidth: wide ? 1072 : 688 }}>{children}</V></ScrollView>;
}
/** A meter. The words beside it carry the meaning. */
export function Bar({ value, tone = "phosphor", c = "h-2" }: { value: number; tone?: Token; c?: string }) { const color = useColor(); const v = Math.max(0, Math.min(1, value)); const w = useSharedValue(v); useEffect(() => { w.value = withTiming(v, { duration: 420 }); }, [v, w]); const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: w.value }] })); return <V accessible={false} c={`overflow-hidden rounded-full bg-line ${c}`}><Animated.View style={[{ height: "100%", borderRadius: 99, backgroundColor: color(tone), transformOrigin: "left" }, fill]} /></V>; }
