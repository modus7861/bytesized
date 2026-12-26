import { LEG, type Campaign, type Track } from "./campaign";
import { currentStreak, practiceDays } from "./feats";

/** What a progress image says, worked out from saved progress. No names, emails or ids. */
export type ShareStats = { cleared: number; total: number; checkpoints: number; days: number; streak: number; accuracy: number | null; strongest: string | null };
const mean = (a: number[]) => a.reduce((n, x) => n + x, 0) / a.length;
export function shareStats(k: Campaign, t: Track, events: { finished_at: string }[], now = new Date()): ShareStats {
  const cleared = Math.min(k.total, t.cleared); const scored = k.levels.filter(l => l.n <= cleared && Number.isFinite(t.best[l.n])).map(l => ({ domain: l.domain, best: Math.min(100, Math.max(0, t.best[l.n])) }));
  const domains = k.domains.map(d => ({ name: d.name, own: scored.filter(s => s.domain === d.id).map(s => s.best) })).filter(d => d.own.length);
  const top = domains.sort((a, b) => mean(b.own) - mean(a.own) || b.own.length - a.own.length)[0];
  return { cleared, total: k.total, checkpoints: Math.floor(cleared / LEG), days: practiceDays(events), streak: currentStreak(events, now), accuracy: scored.length ? Math.round(mean(scored.map(s => s.best))) : null, strongest: top?.name ?? null };
}
