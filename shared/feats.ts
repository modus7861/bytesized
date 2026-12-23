/** Milestones count days practiced in total. A day off never takes anything away, so there is nothing to lose. */
export const MILESTONES = [3, 7, 14, 30, 60, 100] as const;
const day = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
export const practiceDays = (events: { finished_at: string }[]) => new Set(events.map(e => day(e.finished_at))).size;
/** The milestone the latest result reached, or null. Only the first result of a day can reach one. */
export function milestone(before: { finished_at: string }[], latest: { finished_at: string }): number | null {
  if (before.some(e => day(e.finished_at) === day(latest.finished_at))) return null;
  const n = practiceDays(before) + 1; return (MILESTONES as readonly number[]).includes(n) ? n : null;
}
