import { expect, test } from "vitest";
import { between, gap, lit, place, scrollFor, sheets, type Box } from "../packages/shared/spot";

const card = { w: 296, h: 250 }; const over = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
test("the card is always on screen and never covers what it describes", () => {
  for (const [vw, vh] of [[320, 568], [390, 844], [768, 1000], [1280, 800]]) for (const w of [60, 220, vw - 32]) for (const h of [40, 160, 700, 1600]) for (const x of [8, vw - w - 8]) for (const y of [-300, 8, 72, vh - 80]) {
    const c = { ...card, w: Math.min(400, vw - 24) }; const b = lit({ x, y, w, h }, vw, vh, c); const p = place(b, vw, vh, c); const id = [vw, vh, x, y, w, h].join();
    expect(p.x >= 0 && p.y >= 0 && p.x + c.w <= vw && p.y + c.h <= vh, `on screen ${id}`).toBe(true);
    if (y >= 8 && y <= 72) expect(over(b, { ...p, ...c }), `clear of the light ${id}`).toBe(false); // the tour scrolls its target near the top first
  }
});
test("the dim covers everything but the light, with no seam and no overlap, on every frame of a glide", () => {
  const [vw, vh] = [390, 844]; const a = { x: 12.4, y: 80.6, w: 300.2, h: 90.5 }, b = { x: 200, y: 700, w: 178.3, h: 60 };
  for (let k = 0; k <= 1; k += 0.05) { const s = sheets(between(a, b, k), vw, vh); const [top, left, right, low] = s; for (const q of s) for (const v of Object.values(q)) { expect(Number.isInteger(v)).toBe(true); expect(v).toBeGreaterThanOrEqual(0); }
    expect(left.y).toBe(top.h); expect(right.y).toBe(top.h); expect(low.y).toBe(top.h + left.h); expect(low.y + low.h).toBe(vh); expect(right.x + right.w).toBe(vw); expect(left.h).toBe(right.h); expect(right.x - left.w).toBeGreaterThan(0); }
  const shut = sheets({ x: 100, y: 100, w: 0, h: 0 }, vw, vh); expect(shut.reduce((n, q) => n + q.w * q.h, 0)).toBe(vw * vh); expect(gap(a, a)).toBe(0);
});
test("the page scrolls only when the target is out of place", () => { expect(scrollFor({ x: 0, y: 72, w: 100, h: 700 }, 844, 250)).toBeNull(); expect(scrollFor({ x: 0, y: 1200, w: 100, h: 700 }, 844, 250)).toBe(1128); });
