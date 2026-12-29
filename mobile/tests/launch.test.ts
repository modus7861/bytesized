import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { settle } from "../src/ui/settle";

describe("the launch animation", () => {
  it("waits until frames come on time again", async () => { let t = 0; const gaps = [16, 200, 90, 16, 16, 16, 16]; let i = 0; await settle(5000, f => { t += gaps[i++] ?? 16; queueMicrotask(f); }, () => t); expect(i).toBe(6); });
  it("never waits longer than it was told", async () => { const from = Date.now(); await settle(40, () => {}); expect(Date.now() - from).toBeLessThan(400); });
  it("moves only through the native driver, and draws nothing new while it moves", () => { const s = readFileSync(new URL("../src/parts/Launch.tsx", import.meta.url), "utf8"); expect(s).not.toMatch(/react-native-reanimated|react-native-svg/); expect(s.match(/Animated\.timing\(/g)!.length).toBe(s.match(/useNativeDriver: true/g)!.length); });
});
