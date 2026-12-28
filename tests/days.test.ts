import "fake-indexeddb/auto";
import { expect, test } from "vitest";
import { getDays, saveEvent } from "../packages/shared/app/bytesizedDb";
import { notReady } from "../packages/shared/outbox";
import { dayOf, streakOf } from "../packages/shared/streak";
import type { AttemptEvent } from "../packages/shared/types";

const at = (d: number, h = 12) => new Date(2026, 11, d, h).toISOString(); const event = (id: string, finished_at: string) => ({ id, finished_at, cert_code: "CC" }) as unknown as AttemptEvent;
test("a day is kept once on the device, whatever the number of answers and in whatever order they arrive", async () => {
  expect(await getDays()).toEqual([]); await saveEvent(event("a", at(27))); await saveEvent(event("b", at(28, 9))); await saveEvent(event("c", at(28, 23))); await saveEvent(event("a", at(27)));
  const days = await getDays(); expect(days).toEqual([dayOf(at(27)), dayOf(at(28))]); expect(streakOf(days, new Date(2026, 11, 28, 23, 30).getTime())).toMatchObject({ now: 2, today: true });
});
test("days and longer sessions wait quietly until the server knows them", () => { expect(notReady("practice_days", { code: "PGRST205" })).toBe(true); expect(notReady("practice_sessions", { code: "23514" })).toBe(true); });
