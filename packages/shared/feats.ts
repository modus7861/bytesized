import { dayOf } from "./streak";

/** Milestones count days practiced in total, so a day off never takes one away. Days in a row are in streak.ts. */
export const MILESTONES = [3, 7, 14, 30, 60, 100] as const;
/** The milestone the latest result reached, or null, from the days practiced before it. Only the first result of a day can reach one. */
export function milestone(before: Iterable<string>, latest: { finished_at: string }): number | null {
  const days = new Set(before); if (days.has(dayOf(latest.finished_at))) return null;
  return (MILESTONES as readonly number[]).includes(days.size + 1) ? days.size + 1 : null;
}
