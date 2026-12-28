import { LEG, type Campaign, type Track } from "./campaign";
import type { Streak } from "./streak";

/** The middle figure on a progress image: the streak while there is one, and days in total otherwise. */
export const streakFact = (s: ShareStats): [string, string] => (s.streak > 0 ? [String(s.streak), s.longest > s.streak ? `day streak, best ${s.longest}` : "day streak"] : [String(s.days), s.days === 1 ? "study day" : "study days"]);
/** What a progress image says, worked out from saved progress. No names, emails or ids. */
export type ShareStats = { cleared: number; total: number; checkpoints: number; days: number; streak: number; longest: number; accuracy: number | null; strongest: string | null };
const mean = (a: number[]) => a.reduce((n, x) => n + x, 0) / a.length;
export function shareStats(k: Campaign, t: Track, streak: Pick<Streak, "now" | "longest" | "total">): ShareStats {
  const cleared = Math.min(k.total, t.cleared); const scored = k.levels.filter(l => l.n <= cleared && Number.isFinite(t.best[l.n])).map(l => ({ domain: l.domain, best: Math.min(100, Math.max(0, t.best[l.n])) }));
  const domains = k.domains.map(d => ({ name: d.name, own: scored.filter(s => s.domain === d.id).map(s => s.best) })).filter(d => d.own.length);
  const top = domains.sort((a, b) => mean(b.own) - mean(a.own) || b.own.length - a.own.length)[0];
  return { cleared, total: k.total, checkpoints: Math.floor(cleared / LEG), days: streak.total, streak: streak.now, longest: streak.longest, accuracy: scored.length ? Math.round(mean(scored.map(s => s.best))) : null, strongest: top?.name ?? null };
}
