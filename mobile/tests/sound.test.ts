import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KINDS } from "@bytesized/shared/avatar";
import { pool, type Player } from "../src/ui/pool";

function band(size = 4) {
  let t = 1000; const made: (Player & { name: string; log: string[]; broken: () => void; fail?: boolean })[] = [];
  const p = pool((name, broken) => { const x = { name, broken, log: [] as string[], volume: 1, fail: false, play() { x.log.push("play"); }, seekTo: () => { x.log.push("rewind"); return x.fail ? Promise.reject(new Error("gone")) : Promise.resolve(); }, remove() { x.log.push("removed"); } }; made.push(x); return x; }, { size }, () => t);
  return { p, made, wait: (ms: number) => { t += ms; } };
}
describe("the sound pool", () => {
  it("plays a loaded sound at once, and winds it back before playing it again", async () => { const { p, made, wait } = band(); p.ready("tap"); p.ready("tap"); expect(made).toHaveLength(1); p.play("tap", 0.5); expect(made[0].log).toEqual(["play"]); expect(made[0].volume).toBe(0.5); wait(900); p.play("tap", 0.4); await Promise.resolve(); await Promise.resolve(); expect(made).toHaveLength(1); expect(made[0].log).toEqual(["play", "rewind", "play"]); });
  it("lets quick taps overlap on two players and never makes a third", () => { const { p, made, wait } = band(); for (let i = 0; i < 6; i++) { p.play("tap", 1); wait(40); } expect(made).toHaveLength(2); });
  it("lets go of the sound that waited longest when it is full", () => { const { p, made, wait } = band(3); for (const n of ["a", "b", "c", "d"]) { p.play(n, 1); wait(1000); } expect(p.count()).toBe(3); expect(made[0].log).toContain("removed"); expect(made[1].log).not.toContain("removed"); });
  it("replaces a player that broke", async () => { const { p, made, wait } = band(); p.play("a", 1); made[0].broken(); wait(1000); p.play("a", 1); expect(made).toHaveLength(2); made[1].fail = true; wait(1000); p.play("a", 1); await new Promise(r => setTimeout(r)); expect(p.count()).toBe(0); });
  it("gives everything back when the app is left", () => { const { p, made } = band(); p.play("a", 1); p.play("b", 1); p.empty(); expect(p.count()).toBe(0); expect(made.every(m => m.log.includes("removed"))).toBe(true); });
});
describe("sounds in the app", () => {
  const list = readFileSync("src/platform/sounds.ts", "utf8");
  it("ships a voice for every character and a real recording for every name", () => { for (const k of KINDS) expect(list).toContain(`"voice-${k}"`); for (const [, f] of list.matchAll(/require\("\.\.\/\.\.\/(assets\/sounds\/[^"]+)"\)/g)) { expect(existsSync(f), f).toBe(true); const b = readFileSync(f); expect(b.toString("latin1", 0, 4)).toBe("RIFF"); let peak = 0; for (let i = 44; i + 1 < b.length; i += 2) peak = Math.max(peak, Math.abs(b.readInt16LE(i))); expect(peak, f).toBeGreaterThan(1200); } });
  it("needs no network: no sound is loaded from an address", () => expect(readFileSync("src/ui/sound.ts", "utf8") + list).not.toMatch(/https?:\/\//));
});
