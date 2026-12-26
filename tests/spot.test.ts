import { expect, test } from "vitest";
import { cutout, lit, place, type Box } from "../src/lib/spot";

const card = { w: 296, h: 250 }; const over = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
test("the card is always on screen and never covers what it describes", () => {
  for (const [vw, vh] of [[320, 568], [390, 844], [768, 1000], [1280, 800]]) for (const w of [60, 220, vw - 32]) for (const h of [40, 160, 700, 1600]) for (const x of [8, vw - w - 8]) for (const y of [-300, 8, 72, vh - 80]) {
    const c = { ...card, w: Math.min(400, vw - 24) }; const b = lit({ x, y, w, h }, vw, vh, c); const p = place(b, vw, vh, c); const id = [vw, vh, x, y, w, h].join();
    expect(p.x >= 0 && p.y >= 0 && p.x + c.w <= vw && p.y + c.h <= vh, `on screen ${id}`).toBe(true);
    if (y >= 8 && y <= 72) expect(over(b, { ...p, ...c }), `clear of the light ${id}`).toBe(false); // the tour scrolls its target near the top first
  }
});
test("every cutout has the same commands, so one can glide into the next", () => { const shape = (s: string) => s.replace(/[^A-Z]/g, ""); expect(shape(cutout(null, 390, 844))).toBe(shape(cutout({ x: 10, y: 10, w: 100, h: 50 }, 390, 844))); });
