import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Eyewear, Face, Frame, Gear, HOSTS } from "@bytesized/shared/art/character";
import { KEYFRAMES, motionOf } from "~/ui/motion";
import { tw } from "~/ui/tw";

const files = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []; });
const src = files(join(__dirname, "../src")); const css = readFileSync(join(__dirname, "../../src/index.css"), "utf8");
/** Every word inside the class strings of a file. Pieces of a template are read one by one. */
const classes = (text: string) => { const out = new Set<string>(); const words = (s: string) => s.split(/\s+/).forEach(w => w && out.add(w));
  text = text.replace(/[!=]==? "[^"]*"/g, ""); // what is compared is not a class
  for (const m of text.matchAll(/\b(?:c|tone|side|color)="([^"]*)"/g)) words(m[1]);
  for (const m of text.matchAll(/\bc=\{`((?:[^`\\]|\\.)*)`\}/g)) { words(m[1].replace(/\$\{[^}]*\}/g, x => (/^\$\{[\w.[\]()]+\}$/.test(x) ? "\u0000" : ` ${[...x.matchAll(/"([^"]*)"/g)].map(q => q[1]).join(" ")} `)).split(/\s+/).filter(w => !w.includes("\u0000")).join(" ")); }
  for (const m of text.matchAll(/\bc=\{([^`{}]*\?[^`{}]*)\}/g)) for (const q of m[1].matchAll(/[?:]\s*"([^"]*)"/g)) words(q[1]); return out; };

describe("the look", () => {
  it("knows every class name the screens use, in both themes and both widths", () => {
    const unknown: string[] = []; for (const f of src) for (const w of classes(readFileSync(f, "utf8"))) { if (/^(phosphor|signal|amber|coral|cobalt|ok|due|miss|info)$/.test(w)) continue; for (const env of [{ light: false, wide: false }, { light: true, wide: true }]) try { tw(w, env); } catch { unknown.push(`${f.split("/src/")[1]}: ${w}`); } }
    expect([...new Set(unknown)]).toEqual([]);
  });
  it("puts a later size over an earlier one and widens only on a tablet", () => { expect(tw("title text-3xl md:text-5xl", { light: false, wide: false }).text.fontSize).toBe(30); expect(tw("title text-3xl md:text-5xl", { light: false, wide: true }).text.fontSize).toBe(48); });
});
describe("the characters", () => {
  it("has a movement for every keyframe the web app gives its characters", () => {
    const rig = [...css.matchAll(/\.rig[^{]*\{([^}]*)\}/g)].flatMap(m => [...m[1].matchAll(/animation(?:-name)?:\s*([a-z-]+)/g)].map(x => x[1])).filter(n => n !== "none" && css.includes(`@keyframes ${n} `)); expect(rig.length).toBeGreaterThan(15);
    expect([...new Set(rig)].filter(n => !(n in KEYFRAMES))).toEqual([]);
  });
  it("runs, thinks and dances", () => { const set = { mood: "idle", kind: HOSTS.CC.look.kind, alt: false } as const; for (const act of ["run", "think", "dance"] as const) expect(motionOf("head", { ...set, act })).not.toBeNull(); expect(motionOf("part", set)).toBeNull(); expect([Eyewear, Face, Frame, Gear].every(f => typeof f === "function")).toBe(true); });
});
