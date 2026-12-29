import { expect, test } from "vitest";
import { countdown, dayOf, FREEZE, streakOf, streakText, untilReset, week } from "../packages/shared/streak";

const now = new Date(2026, 11, 28, 18, 30).getTime(); /** Days before today, as the app stores them. */ const ago = (...n: number[]) => n.map(d => dayOf(new Date(2026, 11, 28 - d, 12))); const run = (from: number, to: number) => ago(...Array.from({ length: from - to + 1 }, (_, i) => from - i));
test("days in a row count up, and today is not lost until midnight", () => {
  expect(streakOf(run(2, 0), now)).toMatchObject({ now: 3, longest: 3, today: true, total: 3 }); expect(streakOf(run(3, 1), now)).toMatchObject({ now: 3, today: false }); expect(streakOf(run(4, 2), now)).toMatchObject({ now: 0, longest: 3 }); expect(streakOf([], now)).toMatchObject({ now: 0, longest: 0, endsAt: null });
});
test("order and repeats do not matter, so two devices always agree", () => { const a = run(5, 3), b = run(3, 0); expect(streakOf([...b, ...a, ...b], now)).toEqual(streakOf(run(5, 0), now)); });
test("seven days in a row earn a freeze, and it covers one missed day", () => {
  expect(streakOf(run(6, 0), now).freezes).toBe(1); expect(streakOf(run(20, 0), now).freezes).toBe(FREEZE.most);
  expect(streakOf([...run(8, 2), ...ago(0)], now)).toMatchObject({ now: 8, freezes: 0, saved: 1 }); expect(streakOf([...run(7, 2), ...ago(0)], now)).toMatchObject({ now: 1, longest: 6 }); // six days earn nothing, so a gap starts over
  expect(streakOf(run(8, 2), now)).toMatchObject({ now: 7, freezes: 0, saved: 1, today: false }); expect(streakOf(run(9, 3), now).now).toBe(0);
});
test("bad days and days from the future are left out", () => { expect(streakOf([...run(1, 0), "2026-13-40", "x", "2027-05-01"], now)).toMatchObject({ now: 2, total: 2 }); });
test("the clock runs to the learner's own midnight", () => {
  expect(untilReset(now)).toBe(5.5 * 36e5); expect(countdown(5.5 * 36e5)).toBe("5 h 30 min"); expect(countdown(2e4)).toBe("1 min"); expect(streakOf(run(1, 0), now).endsAt).toBe(new Date(2026, 11, 30).getTime()); expect(streakOf(run(2, 1), now).endsAt).toBe(new Date(2026, 11, 29).getTime());
  expect(streakText(streakOf(run(2, 1), now), now)).toMatchObject({ badge: "2-day streak", line: "Practice in the next 5 h 30 min to keep it." });
});
test("the week shows seven days and ends today", () => { const w = week(ago(0, 2), now); expect(w).toHaveLength(7); expect(w.map(d => d.done)).toEqual([false, false, false, false, true, false, true]); expect(w[6]).toMatchObject({ today: true, day: "2026-12-28", name: "M" }); });
