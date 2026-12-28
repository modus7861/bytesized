/** Where a speech bubble goes so that all of it stays on the screen. Both apps place theirs with this. All numbers are points from the top left of the window. */
export type Box = { x: number; y: number; w: number; h: number };
export type Edges = { top: number; right: number; bottom: number; left: number };
export type Place = { x: number; y: number; side: "above" | "below"; /** Middle of the tail, from the left of the bubble. */ tail: number };
export const BUBBLE = { width: 216, gap: 8, margin: 12, /** Keeps the tail off the rounded corners. */ corner: 16 } as const;
/** The widest a bubble may be on this screen. */
export const bubbleWidth = (screen: { w: number }, safe: Edges) => Math.min(BUBBLE.width, screen.w - safe.left - safe.right - BUBBLE.margin * 2);
/** Over its speaker when there is room, under it otherwise, and always clear of the edges, the status bar and the home bar. */
export function placeBubble(who: Box, size: { w: number; h: number }, screen: { w: number; h: number }, safe: Edges): Place {
  const { gap, margin, corner } = BUBBLE; const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(Math.max(low, high), v));
  const left = safe.left + margin, top = safe.top + margin / 2; const middle = who.x + who.w / 2; const x = clamp(middle - size.w / 2, left, screen.w - safe.right - margin - size.w);
  const over = who.y - gap - size.h, under = who.y + who.h + gap; const floor = screen.h - safe.bottom - margin - size.h; const side = over >= top || under > floor ? "above" : "below";
  return { x, y: clamp(side === "above" ? over : under, top, floor), side, tail: clamp(middle - x, corner, size.w - corner) };
}
