import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
const css = readFileSync("src/index.css", "utf8");
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map(m => [m[1], [+m[2], +m[3], +m[4]]]));
const [light, darkOnly] = css.split("@media (prefers-color-scheme: dark)").map(tokens);
const dark = { ...light, ...darkOnly }; // brand colors are set once and hold in both modes
const lum = (c: number[]) => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const TEXT = [["ink", "canvas"], ["ink", "surface"], ["ink", "tint"], ["muted", "canvas"], ["muted", "surface"], ["muted", "tint"], ["primary", "canvas"], ["primary", "surface"], ["primary", "tint"], ["primary", "info-bg"],
  ["ok", "ok-bg"], ["ok", "surface"], ["due", "due-bg"], ["miss", "miss-bg"], ["miss", "surface"], ["miss", "canvas"], ["info", "info-bg"], ["on-cta", "cta"], ["on-pollen", "pollen"], ["on-rail", "rail"]];
test.each([["light", light], ["dark", dark]] as const)("%s text meets AA and control borders meet 3:1", (_n, t) => {
  for (const [f, b] of TEXT) expect(ratio(t[f], t[b]), `${f} on ${b}`).toBeGreaterThanOrEqual(4.5);
  for (const b of ["canvas", "surface"]) expect(ratio(t.edge, t[b]), `edge on ${b}`).toBeGreaterThanOrEqual(3);
});
test("the five brand colors are exact", () => {
  expect([light.rail, light.jungle, light.cta, light.scarlet, light.pollen]).toEqual([[0x3a, 0x40, 0x5a], [0x49, 0x84, 0x67], [0x52, 0xb7, 0x88], [0xdb, 0x3a, 0x34], [0xff, 0xc8, 0x57]]);
});
test("the launch screen uses the same canvas as the app", () => {
  const html = readFileSync("index.html", "utf8"); const hex = (c: number[]) => "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  for (const t of [light, dark]) expect(html).toContain(`background: ${hex(t.canvas)}`);
});
