// SM-2-style scheduler and misconception weighting. Pure functions, covered by tests/srs.test.ts.
export type Progress = { scenario_id: string; attempts: number; correct: number; ease: number; interval_days: number; due_at: string; confidence?: number | null; updated_at?: string };
export type Miscon = { cert_code: string; misconception_tag: string; miss_count: number; strength: number; last_miss: string; updated_at?: string };

const DAY = 864e5;
const MAX_INTERVAL = 180;
/** Below this weight a misconception counts as resolved and leaves the refresher. */
export const WEAK = 0.4;

export const newProgress = (scenario_id: string, now = Date.now()): Progress =>
  ({ scenario_id, attempts: 0, correct: 0, ease: 2.3, interval_days: 0, due_at: new Date(now).toISOString() });

export function review(p: Progress, correct: boolean, confidence = 3, now = Date.now()): Progress {
  let { ease, interval_days: i } = p;
  if (correct) {
    i = Math.min(MAX_INTERVAL, i < 1 ? 1 : i < 2 ? 3 : i * ease);
    ease = Math.max(1.3, ease + (confidence >= 4 ? 0.1 : confidence <= 2 ? -0.05 : 0));
  } else {
    i = 0.25; // retry in about six hours
    ease = Math.max(1.3, ease - 0.2);
  }
  return { ...p, attempts: p.attempts + 1, correct: p.correct + +correct, ease, interval_days: i, confidence, due_at: new Date(now + i * DAY).toISOString() };
}
export const isDue = (p: Progress, now = Date.now()) => new Date(p.due_at).getTime() <= now;

export type Stage = "new" | "missed" | "learning" | "due" | "mastered";
/** Where an incident sits in the spacing cycle. Mastered means it was recalled across a gap of a week or more. */
export function stageOf(p: Progress | undefined, now = Date.now()): Stage {
  if (!p) return "new";
  if (isDue(p, now)) return "due";
  return p.interval_days < 1 ? "missed" : p.interval_days < 7 ? "learning" : "mastered";
}
/** "in 6 hours", "tomorrow", "in 3 days". */
export function returnsIn(p: Progress, now = Date.now()): string {
  const h = (new Date(p.due_at).getTime() - now) / 36e5;
  if (h <= 0) return "now";
  if (h < 20) return Math.ceil(h) === 1 ? "in 1 hour" : `in ${Math.ceil(h)} hours`;
  const d = Math.round(h / 24); return d <= 1 ? "tomorrow" : `in ${d} days`;
}

/** Strength decays with a 14-day half-life, so old mistakes fade unless repeated. */
export const weight = (m: Miscon, now = Date.now()) => m.strength * Math.pow(0.5, Math.max(0, now - new Date(m.last_miss).getTime()) / (14 * DAY));

/** The updated misconception after an attempt, or null when there is nothing to record. A confident mistake counts extra. */
export function updateMisconception(prev: Miscon | undefined, cert: string, tag: string, correct: boolean, confidence = 3, now = Date.now()): Miscon | null {
  if (correct) return prev ? { ...prev, strength: prev.strength * 0.5 } : null;
  const add = confidence >= 4 ? 1.5 : 1;
  return { cert_code: cert, misconception_tag: tag, miss_count: (prev?.miss_count ?? 0) + 1, strength: (prev ? weight(prev, now) : 0) + add, last_miss: new Date(now).toISOString() };
}

type Drillable = { id: string; cert_code: string; payload: { misconception_tag: string } };
/** Two-minute refresher: about four incidents, weakest tags first, then whatever is due. */
export function buildRefresher<T extends Drillable>(scenarios: T[], mis: Miscon[], prog: Progress[], cert?: string, n = 4, now = Date.now()): T[] {
  const w = new Map(mis.map(m => [`${m.cert_code}:${m.misconception_tag}`, weight(m, now)]));
  const due = new Set(prog.filter(p => isDue(p, now)).map(p => p.scenario_id));
  return scenarios.filter(s => !cert || s.cert_code === cert)
    .map(s => { const k = w.get(`${s.cert_code}:${s.payload.misconception_tag}`) ?? 0; return { s, score: (k >= WEAK ? k * 2 : 0) + (due.has(s.id) ? 1 : 0) }; })
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n).map(x => x.s);
}
