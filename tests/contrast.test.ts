import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
const css = readFileSync("src/index.css", "utf8");
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map(m => [m[1], [+m[2], +m[3], +m[4]]]));
const [dark, lightOnly] = css.split(':root[data-theme="light"]').map(tokens);
const light = { ...dark, ...lightOnly }; // fills are set once and hold in both themes
const lum = (c: number[]) => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const TEXT = [["ink", "canvas"], ["ink", "surface"], ["ink", "tint"], ["muted", "canvas"], ["muted", "surface"], ["muted", "tint"], ["primary", "canvas"], ["primary", "surface"], ["primary", "tint"], ["primary", "info-bg"],
  ["ok", "ok-bg"], ["ok", "surface"], ["due", "due-bg"], ["miss", "miss-bg"], ["miss", "surface"], ["miss", "canvas"], ["info", "info-bg"], ["on-primary", "primary"], ["due", "surface"], ["ok", "canvas"], ["on-fill", "phosphor"], ["on-fill", "amber"], ["on-fill", "coral"], ["on-fill", "signal"], ["on-cobalt", "cobalt"], ["on-rail", "rail"], ["signal", "rail"], ["ink", "raised"], ["muted", "raised"], ["primary", "raised"], ["muted", "stage"], ["due", "canvas"]];
test.each([["light", light], ["dark", dark]] as const)("%s text meets AA and control borders meet 3:1", (_n, t) => {
  for (const [f, b] of TEXT) expect(ratio(t[f], t[b]), `${f} on ${b}`).toBeGreaterThanOrEqual(4.5);
  for (const b of ["canvas", "surface"]) expect(ratio(t.edge, t[b]), `edge on ${b}`).toBeGreaterThanOrEqual(3);
});
test("the launch screen uses the same canvas as the app", () => {
  const html = readFileSync("index.html", "utf8"); const hex = (c: number[]) => "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
  for (const t of [light, dark]) expect(html).toContain(`background: ${hex(t.canvas)}`);
});
