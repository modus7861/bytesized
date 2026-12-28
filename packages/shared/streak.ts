/**
 * Day streaks, worked out from nothing but the set of days practiced. The same days give the same answer on every device,
 * so there is no counter to sync and two devices can never disagree: their days are simply joined.
 */
export type Streak = { /** Days practiced in a row. Days covered by a freeze keep the run alive but are not counted. */ now: number; longest: number; /** Freezes in hand. */ freezes: number; /** Days the current run was saved by a freeze. */ saved: number; today: boolean; total: number; /** When the run ends if nothing more is practiced, or null without a run. */ endsAt: number | null };
/** Every seventh day in a row earns a freeze. It covers one missed day by itself, and two can be held. */
export const FREEZE = { every: 7, most: 2 } as const;
export const DAY_KEY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const two = (n: number) => String(n).padStart(2, "0");
/** The learner's own calendar day, such as "2026-12-28". */
export const dayOf = (at: number | string | Date) => { const d = new Date(at); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
/** Days since 1970, free of time zones and clock changes. */
const number = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
/** Local midnight at the start of the day that is `n` days from now. */
const midnight = (now: number, n: number) => { const d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(); };

export function streakOf(days: Iterable<string>, now = Date.now()): Streak {
  const today = number(dayOf(now)); const all = [...new Set(days)].filter(d => DAY_KEY.test(d)).map(number).filter(n => !Number.isNaN(n) && n <= today).sort((a, b) => a - b); // a day ahead comes from a device in another time zone, and counts once it arrives
  let run = 0, longest = 0, freezes = 0, saved = 0;
  all.forEach((n, i) => {
    const missed = i ? n - all[i - 1] - 1 : 0;
    if (i && missed <= freezes) { run++; freezes -= missed; saved += missed; } else { run = 1; freezes = 0; saved = 0; }
    if (run % FREEZE.every === 0) freezes = Math.min(FREEZE.most, freezes + 1); longest = Math.max(longest, run);
  });
  const last = all.at(-1); const total = all.length; if (last === undefined) return { now: 0, longest, freezes: 0, saved: 0, today: false, total, endsAt: null };
  const missed = Math.max(0, today - last - 1); if (missed > freezes) return { now: 0, longest, freezes: 0, saved: 0, today: false, total, endsAt: null };
  freezes -= missed; saved += missed; const done = last === today; return { now: run, longest, freezes, saved, today: done, total, endsAt: midnight(now, (done ? 2 : 1) + freezes) };
}
/** Milliseconds until the learner's day ends and a new one can be earned. */
export const untilReset = (now = Date.now()) => midnight(now, 1) - now;
/** "5 h 20 min", or "12 min" near the end. */
export function countdown(ms: number): string { const m = Math.max(1, Math.ceil(ms / 6e4)); const h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`; }

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** What the streak says about itself, everywhere it is shown. */
export function streakText(s: Streak, now = Date.now()): { badge: string; line: string; freeze: string } {
  const left = countdown(untilReset(now)); const freeze = s.freezes ? `${s.freezes} ${s.freezes === 1 ? "freeze" : "freezes"} in hand. A freeze covers one missed day by itself.` : s.now ? `${days(FREEZE.every - (s.now % FREEZE.every))} more in a row earns a freeze, which covers a missed day.` : `${FREEZE.every} days in a row earn a freeze, which covers a missed day.`;
  const line = !s.now ? (s.total ? `Answer one question today to start a new streak. Your best is ${days(s.longest)}.` : "Answer one question today to start your streak.") : s.today ? `Today counts. The next day starts in ${left}.` : s.freezes ? `Practice in the next ${left} to add today. If you miss it, a freeze is used.` : `Practice in the next ${left} to keep it.`;
  return { badge: s.now ? `${s.now}-day streak` : "No streak yet", line, freeze };
}
/** The last seven days, oldest first, for a row of dots. */
export function week(days: Iterable<string>, now = Date.now()): { day: string; name: string; done: boolean; today: boolean }[] {
  const have = new Set(days); return Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 6 + i); return { day: dayOf(d), name: "SMTWTFS"[d.getDay()], done: have.has(dayOf(d)), today: i === 6 }; });
}
