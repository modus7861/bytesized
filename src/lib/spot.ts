/** Where the tour's cutout and card go. Plain geometry, so it can be tested without a browser. */
export type Box = { x: number; y: number; w: number; h: number };
const EDGE = 12, GAP = 16, PAD = 8;
const within = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/** The part of a target that is lit: a little larger than the target, inside the screen, and short enough to leave room for the card. */
export function lit(t: Box, vw: number, vh: number, card: { w: number; h: number }): Box {
  const x = Math.max(4, t.x - PAD), y = within(t.y - PAD, 4, vh - 8); const w = Math.min(vw - 4, t.x + t.w + PAD) - x; const beside = vw - w >= card.w + GAP + EDGE * 2 + 8;
  const most = beside || y >= card.h + GAP + EDGE ? vh - 8 : Math.max(48, vh - card.h - GAP - EDGE - y); return { x, y, w, h: within(Math.min(vh - 4, t.y + t.h + PAD) - y, 4, most) };
}
/** Below the light if it fits, then above, then beside it. As a last resort the card sits at the bottom edge. */
export function place(b: Box | null, vw: number, vh: number, card: { w: number; h: number }): { x: number; y: number } {
  if (!b) return { x: Math.round((vw - card.w) / 2), y: Math.round(Math.max(EDGE, (vh - card.h) / 2)) };
  const x = within(b.x + b.w / 2 - card.w / 2, EDGE, vw - card.w - EDGE), y = within(b.y, EDGE, vh - card.h - EDGE);
  if (b.y + b.h + GAP + card.h + EDGE <= vh) return { x, y: b.y + b.h + GAP };
  if (b.y - GAP - card.h >= EDGE) return { x, y: b.y - GAP - card.h };
  if (b.x + b.w + GAP + card.w + EDGE <= vw) return { x: b.x + b.w + GAP, y };
  if (b.x - GAP - card.w >= EDGE) return { x: b.x - GAP - card.w, y };
  return { x, y: Math.max(EDGE, vh - card.h - EDGE) };
}
/** A screen-sized shape with a rounded window in it. Always the same commands, so the browser can glide from one to the next. */
export function cutout(b: Box | null, vw: number, vh: number): string {
  const { x, y, w, h } = b ?? { x: vw / 2, y: vh / 2, w: 0, h: 0 }; const r = Math.min(16, w / 2, h / 2); const X = x + w, Y = y + h; const n = (...a: number[]) => a.map(v => Math.round(v * 10) / 10).join(" ");
  return `M0 0L${n(vw, 0)}L${n(vw, vh)}L${n(0, vh)}ZM${n(x + r, y)}L${n(X - r, y)}Q${n(X, y, X, y + r)}L${n(X, Y - r)}Q${n(X, Y, X - r, Y)}L${n(x + r, Y)}Q${n(x, Y, x, Y - r)}L${n(x, y + r)}Q${n(x, y, x + r, y)}Z`;
}
