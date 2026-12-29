import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, { FadeOut, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Box, bubbleWidth, placeBubble } from "@bytesized/shared/bubble";
import { useCalm } from "~/platform";
import { type Seat, T, useColor, V } from "./kit";
import { onScrollStart } from "./rest";

/**
 * What characters say, on one layer over every page. A bubble drawn inside a page is cut off by the scroll view around it on Android,
 * so a character only tells this layer what it says and where it stands. The layer measures the words, keeps them inside the safe area and never takes a touch.
 */
type Line = { id: number; text: string; who: Box }; let line: Line | null = null; let last = 0; const subs = new Set<() => void>(); const put = (l: Line | null) => { line = l; subs.forEach(f => f()); }; const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** Says something over whoever sits at `who`. Returns what takes it back, which leaves a newer line alone. */
export function speak(who: Box, text: string): () => void { const id = ++last; put({ id, text, who }); return () => { if (line?.id === id) put(null); }; }
export const hush = () => { if (line) put(null); };

export function SpeechLayer() {
  const now = useSyncExternalStore(watch, () => line, () => line); const { width, height } = useWindowDimensions(); useEffect(() => onScrollStart(hush), []); useEffect(() => { hush(); }, [width, height]); return now ? <Bubble key={now.id} line={now} w={width} h={height} /> : null;
}
function Bubble({ line, w, h }: { line: Line; w: number; h: number }) {
  const safe = useSafeAreaInsets(); const color = useColor(); const calm = useCalm(); const layer = useRef<Seat>(null); const [base, setBase] = useState<{ x: number; y: number } | null>(null); const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => { layer.current?.measureInWindow((x, y) => setBase({ x: x || 0, y: y || 0 })); }, []); // the layer may start below the status bar, and a character is measured from the window
  const at = base && size ? placeBubble({ ...line.who, x: line.who.x - base.x, y: line.who.y - base.y }, size, { w, h: h - base.y }, safe) : null; const edge = { borderColor: color("edge") };
  return <View ref={layer} collapsable={false} pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, zIndex: 60, elevation: 12 }}>
    <View onLayout={e => { const { width, height } = e.nativeEvent.layout; setSize(s => (s && Math.abs(s.w - width) < 1 && Math.abs(s.h - height) < 1 ? s : { w: width, h: height })); }} style={{ position: "absolute", left: at?.x ?? 0, top: at?.y ?? 0, maxWidth: bubbleWidth({ w }, safe), opacity: at ? 1 : 0 }}>
      {at ? <Animated.View entering={calm ? undefined : ZoomIn.duration(200)} exiting={calm ? undefined : FadeOut.duration(120)}><Words text={line.text} /><View style={[{ position: "absolute", left: at.tail - 5, width: 10, height: 10, backgroundColor: color("raised"), transform: [{ rotate: "45deg" }] }, edge, at.side === "above" ? { bottom: -5, borderRightWidth: 1, borderBottomWidth: 1 } : { top: -5, borderLeftWidth: 1, borderTopWidth: 1 }]} /></Animated.View> : <Words text={line.text} />}</View></View>;
}
const Words = ({ text }: { text: string }) => <V c="rounded-lg border border-edge bg-raised px-3 py-1.5"><T accessibilityLiveRegion="polite" c="text-center text-sm">{text}</T></V>;
