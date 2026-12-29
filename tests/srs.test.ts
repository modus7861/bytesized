import { expect, test } from "vitest";
import { buildRefresher, isDue, newProgress, review, updateMisconception, weight, WEAK } from "../packages/shared/srs";
const T = Date.UTC(2026, 0, 1), DAY = 864e5;
test("correct answers space out, a mistake comes back in hours", () => {
  let p = newProgress("a", T); const gaps: number[] = [];
  for (let i = 0; i < 4; i++) { p = review(p, true, 4, T); gaps.push(p.interval_days); }
  expect(gaps[0]).toBe(1); expect(gaps[1]).toBe(3); expect(gaps[3]).toBeGreaterThan(gaps[2]);
  p = review(p, false, 3, T); expect(p.interval_days).toBe(0.25); expect(isDue(p, T + DAY)).toBe(true); expect(p.attempts).toBe(5); expect(p.correct).toBe(4);
});
test("misconceptions grow with misses, fade with time, ease with correct answers", () => {
  const one = updateMisconception(undefined, "CC", "x", false, 3, T)!; const two = updateMisconception(one, "CC", "x", false, 5, T)!;
  expect(two.miss_count).toBe(2); expect(two.strength).toBeCloseTo(2.5);
  expect(weight(two, T + 14 * DAY)).toBeCloseTo(1.25); expect(updateMisconception(two, "CC", "x", true, 3, T)!.strength).toBeCloseTo(1.25);
  expect(updateMisconception(undefined, "CC", "x", true)).toBeNull();
});
test("refresher puts weak tags first, keeps certs apart and drops faded ones", () => {
  const s = (id: string, cert_code: string, tag: string) => ({ id, cert_code, payload: { misconception_tag: tag } });
  const all = [s("1", "CC", "x"), s("2", "PT+", "x"), s("3", "CC", "y"), s("4", "CC", "z")];
  const mis = [updateMisconception(undefined, "CC", "x", false, 3, T)!]; const due = [newProgress("3", T)];
  expect(buildRefresher(all, mis, due, undefined, 4, T).map(x => x.id)).toEqual(["1", "3"]);
  expect(weight(mis[0], T + 60 * DAY)).toBeLessThan(WEAK); expect(buildRefresher(all, mis, [], undefined, 4, T + 60 * DAY)).toEqual([]);
});
