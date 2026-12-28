import { expect, test } from "vitest";
import { bitAt, callAt, camAt, FINISH, heroAt, raysAt, ribbonAt, ringAt, runAt, rushAt, SCENES, STAGE } from "../packages/shared/art/finish";
import { KINDS } from "../packages/shared/avatar";
import { type Box, bubbleWidth, placeBubble } from "../packages/shared/bubble";

const shows = KINDS.flatMap(k => (["win", "perfect"] as const).map(how => [k, how, FINISH[k][how]] as const)); const steps = Array.from({ length: 201 }, (_, i) => i / 200);
test("every character has a finish and a perfect finish of its own", () => {
  expect(Object.keys(FINISH).sort()).toEqual([...KINDS].sort()); expect(new Set(shows.map(x => JSON.stringify(x[2].hero))).size).toBe(KINDS.length * 2); expect(new Set(KINDS.map(k => FINISH[k].scene)).size).toBe(KINDS.length); expect(new Set(shows.map(x => x[2].call)).size).toBe(KINDS.length * 2);
  for (const k of KINDS) { expect(FINISH[k].perfect.ms, k).toBeGreaterThan(FINISH[k].win.ms); expect(SCENES[FINISH[k].scene].back.length + SCENES[FINISH[k].scene].mid.length).toBeGreaterThan(2); }
});
test("a finish starts and ends in order, on its feet, with the camera level", () => {
  for (const [k, how, s] of shows) { const at = `${k} ${how}`; for (const keys of [s.hero, s.cam]) { expect(keys[0].at, at).toBe(0); expect(keys.at(-1)!.at, at).toBe(1); keys.slice(1).forEach((x, i) => expect(x.at, at).toBeGreaterThan(keys[i].at)); }
    expect(s.cross, at).toBeLessThan(s.hit); expect(s.hit, at).toBeLessThan(0.9); const [x, y, r, w, h] = heroAt(s, 1); expect([x, Math.abs(y), Math.abs(r % 360), w, h], at).toEqual([0, 0, 0, 1, 1]); expect(camAt(s, 1).map(v => v + 0), at).toEqual([0, 0, 0, 1, 0, 0]); expect(runAt(s, s.cross)).toBe(1); expect(ribbonAt(s, 1)[2]).toBe(0); expect(callAt(s, 1)).toEqual([1, -0, 1]); expect(ringAt(s, 1)[1], at).toBe(0); for (let i = 0; i < 20; i++) expect(bitAt(s, 1, i, 20)[4], at).toBe(0); }
});
test("nobody leaves the stage or shrinks away, and every number is a number", () => {
  for (const [k, how, s] of shows) for (const p of steps) { const [x, y, , w, h] = heroAt(s, p); const at = `${k} ${how} ${p}`; expect(Math.abs(x), at).toBeLessThanOrEqual(STAGE.w / 2 - 28); expect(STAGE.floor - STAGE.hero + y, at).toBeGreaterThanOrEqual(12); expect(h, at).toBeGreaterThan(0.6); expect(Math.abs(w), at).toBeLessThan(1.35); expect(camAt(s, p)[3], at).toBeLessThan(1.4);
    for (const v of [...camAt(s, p), ...rushAt(s, p, 3), ...bitAt(s, p, 15, 20), ...ringAt(s, p), ...raysAt(s, p)]) expect(Number.isFinite(v), at).toBe(true); }
});

const phone = { w: 360, h: 780 }, safe = { top: 34, right: 0, bottom: 24, left: 0 }; const inside = (who: Box, size: { w: number; h: number }, screen = phone, edges = safe) => { const b = placeBubble(who, size, screen, edges); expect(b.x).toBeGreaterThanOrEqual(edges.left); expect(b.x + size.w).toBeLessThanOrEqual(screen.w - edges.right); expect(b.y).toBeGreaterThanOrEqual(edges.top); expect(b.y + size.h).toBeLessThanOrEqual(screen.h - edges.bottom); expect(b.tail).toBeGreaterThan(8); expect(b.tail).toBeLessThan(size.w - 8); return b; };
test("a speech bubble stays whole wherever its speaker stands", () => {
  for (const x of [-20, 0, 16, 128, 240, 330]) for (const y of [0, 40, 110, 400, 690]) for (const h of [32, 52, 92]) inside({ x, y, w: 104, h: 104 }, { w: bubbleWidth(phone, safe), h });
  const home = inside({ x: 16, y: 111, w: 104, h: 104 }, { w: 216, h: 52 }); expect(home).toMatchObject({ side: "above", x: 12 }); expect(home.x + home.tail).toBe(68); // Home on a small phone, where the words used to be cut off
  expect(inside({ x: 16, y: 50, w: 104, h: 104 }, { w: 216, h: 52 }).side).toBe("below"); inside({ x: 0, y: 20, w: 80, h: 80 }, { w: 216, h: 70 }, { w: 780, h: 360 }, { top: 0, right: 48, bottom: 20, left: 48 });
});
