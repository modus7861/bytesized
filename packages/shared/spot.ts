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
/** The dim around the light, as four sheets that meet without a gap or an overlap: above, left, right and below. Whole pixels, so no seam shows while they move. */
export function sheets(b: Box, vw: number, vh: number): [Box, Box, Box, Box] {
  const r = Math.round; const x = within(r(b.x), 0, vw), y = within(r(b.y), 0, vh), X = within(r(b.x + b.w), x, vw), Y = within(r(b.y + b.h), y, vh);
  return [{ x: 0, y: 0, w: vw, h: y }, { x: 0, y, w: x, h: Y - y }, { x: X, y, w: vw - X, h: Y - y }, { x: 0, y: Y, w: vw, h: vh - Y }];
}
export const between = (a: Box, b: Box, k: number): Box => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });
/** How far apart two boxes are, in pixels over all four edges. */
export const gap = (a: Box, b: Box) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h);
/** How far to scroll so the target sits near the top, with the card's height left free. Null when it is already comfortably in view. */
export function scrollFor(t: Box, vh: number, cardH: number): number | null {
  const free = vh - cardH; const top = t.h > free - 120 || vh < 700 ? 72 : Math.max(72, (free - t.h) / 2); return Math.abs(t.y - top) < 8 ? null : t.y - top;
}
