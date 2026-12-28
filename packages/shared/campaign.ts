import type { Pointers } from "./pointers";
import { refOf } from "./study";
import type { Cert } from "./types";

/** Campaign rules: how an outline becomes levels, how checkpoints skip ahead, and what time away does. Pure, so a mobile app plays by the same rules. */
export const LEG = 5; export const MIN_LEVELS = 60; export const MAX_LEVELS = 100;
const DAY = 864e5;
export type Level = { n: number; leg: number; checkpoint: boolean; domain: string; objective: string; ref: string; title: string; part: number; parts: number };
export type Campaign = { cert: Cert; levels: Level[]; total: number; domains: { id: string; name: string; weight: number; from: number; to: number }[] };

/** About three levels per objective, rounded to whole legs, between 60 and 100. Heavier domains get more levels. Objectives without material are left out and their share goes to the rest, so the length of a path never depends on it. */
export function buildCampaign(p: Pointers, taught?: Set<string>): Campaign {
  const every = p.domains.flatMap(d => d.objectives.map(o => ({ d, o }))); const open = every.filter(x => !taught || taught.has(refOf(p.cert, x.o.id))); const used = open.length ? open : every;
  const objectives = used.map(x => ({ ...x, share: x.d.weight / used.filter(y => y.d === x.d).length }));
  const total = Math.min(MAX_LEVELS, Math.max(MIN_LEVELS, Math.round((every.length * 3.2) / LEG) * LEG)); const room = total - total / LEG;
  const all = objectives.reduce((n, x) => n + x.share, 0); const want = objectives.map(x => (x.share / all) * room); const parts = want.map(w => Math.max(1, Math.floor(w)));
  const order = want.map((_, i) => i).sort((a, b) => (want[b] - parts[b]) - (want[a] - parts[a]));
  for (let left = room - parts.reduce((a, b) => a + b, 0), i = 0; left !== 0; i++) { const k = order[left > 0 ? i % order.length : order.length - 1 - (i % order.length)]; if (left > 0) { parts[k]++; left--; } else if (parts[k] > 1) { parts[k]--; left++; } }
  const levels: Level[] = [];
  const push = (l: Omit<Level, "n" | "leg">) => { const n = levels.length + 1; levels.push({ ...l, n, leg: Math.ceil(n / LEG) }); };
  objectives.forEach(({ d, o }, i) => { for (let k = 0; k < parts[i]; k++) {
    push({ checkpoint: false, domain: d.id, objective: o.id, ref: refOf(p.cert, o.id), title: o.title, part: k + 1, parts: parts[i] });
    if ((levels.length + 1) % LEG === 0) push({ checkpoint: true, domain: d.id, objective: o.id, ref: refOf(p.cert, o.id), title: `Checkpoint ${(levels.length + 1) / LEG}`, part: 1, parts: 1 });
  } });
  const domains = p.domains.map(d => { const own = levels.filter(l => l.domain === d.id); return { id: d.id, name: d.name, weight: d.weight, from: own[0]?.n ?? 0, to: own.at(-1)?.n ?? 0 }; });
  return { cert: p.cert, levels, total: levels.length, domains };
}

/** streak, due and last answered, both in minutes since 1970. */
export type Recall = [streak: number, due: number, last: number];
/** What one learner has done on one path. `epoch` counts rollbacks, so an old copy can never undo one. */
export type Track = { v: 1; epoch: number; cleared: number; skipped: number[]; best: Record<string, number>; recall: Record<string, Recall>; last: string; paused?: string | null; owed?: boolean; exams?: number };
export const newTrack = (now = Date.now()): Track => ({ v: 1, epoch: 0, cleared: 0, skipped: [], best: {}, recall: {}, last: new Date(now).toISOString() });
const obj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);
/** Reads a copy from storage or the server and repairs anything that does not fit. */
export function readTrack(v: unknown, now = Date.now()): Track {
  const t = obj(v) ? v : {}; const int = (x: unknown) => (Number.isInteger(x) && (x as number) > 0 ? Math.min(x as number, 1e4) : 0); const date = (x: unknown) => typeof x === "string" && !isNaN(Date.parse(x));
  return { v: 1, epoch: int(t.epoch), cleared: Math.min(MAX_LEVELS, int(t.cleared)), skipped: Array.isArray(t.skipped) ? t.skipped.filter(Number.isInteger) : [], best: obj(t.best) ? t.best : {},
    recall: Object.fromEntries(Object.entries(obj(t.recall) ? t.recall : {}).filter(([, r]) => Array.isArray(r) && r.length === 3 && r.every(Number.isFinite))) as Track["recall"],
    last: date(t.last) ? t.last : new Date(now).toISOString(), ...(date(t.paused) ? { paused: t.paused } : {}), ...(t.owed === true ? { owed: true } : {}), ...(int(t.exams) ? { exams: int(t.exams) } : {}) };
}
/** Joins two copies of one path, such as a guest's and the account's. Nothing earned on either is lost, except across a rollback. */
export function mergeTracks(a: Track, b: Track): Track {
  const [newer, older] = a.last >= b.last ? [a, b] : [b, a]; const recall = { ...older.recall };
  for (const [k, r] of Object.entries(newer.recall)) if (!recall[k] || r[2] >= recall[k][2]) recall[k] = r;
  if (a.epoch !== b.epoch) { const lead = a.epoch > b.epoch ? a : b; return { ...lead, recall, last: newer.last }; }
  const best = { ...a.best }; for (const [k, v] of Object.entries(b.best)) best[k] = Math.max(best[k] ?? 0, v);
  const cleared = Math.max(a.cleared, b.cleared); const lead = a.cleared >= b.cleared ? a : b;
  return { ...newer, cleared, skipped: lead.skipped, best, recall };
}

// ---------- levels ----------
/** Levels open one at a time. The checkpoint that closes the current leg is always open, which is how a learner skips ahead. */
export const nextCheckpoint = (t: Track) => (Math.floor(t.cleared / LEG) + 1) * LEG;
export const isOpen = (t: Track, n: number) => n >= 1 && (n <= t.cleared + 1 || n === nextCheckpoint(t));
/** The pass marks, in one place. Every fifth level is a milestone stage, called a Checkpoint, and asks for more. The database checks the same numbers. */
export const PASS = { level: 80, checkpoint: 85, retention: 80 } as const; export type Graded = keyof typeof PASS;
/** How many right answers a pass takes: 7 of 8, 11 of 12, 8 of 10. */
export const needed = (mode: Graded, of: number) => Math.ceil((of * PASS[mode]) / 100);
export const passed = (mode: Graded, right: number, of: number) => of > 0 && right * 100 >= of * PASS[mode];
/** "80% to pass, 7 of 8". */
export const passLine = (mode: Graded, of: number) => `${PASS[mode]}% to pass, ${needed(mode, of)} of ${of}`;

/** Study of any kind restarts the clock. It never cancels an exam that is already owed. */
export const touch = (t: Track, now = Date.now()): Track => ({ ...t, owed: health(t, now).state === "exam" || undefined, last: new Date(now).toISOString() });
export function finishLevel(t: Track, n: number, right: number, of: number, now = Date.now()): Track {
  const ok = passed(n % LEG ? "level" : "checkpoint", right, of); const best = { ...t.best, [n]: Math.max(t.best[n] ?? 0, Math.round((right / of) * 100)) }; const base = { ...touch(t, now), best };
  if (!ok || n <= t.cleared || !isOpen(t, n)) return { ...base, skipped: ok ? t.skipped.filter(x => x !== n) : t.skipped };
  const jumped = Array.from({ length: n - t.cleared - 1 }, (_, i) => t.cleared + 1 + i);
  return { ...base, cleared: n, skipped: [...t.skipped, ...jumped] };
}

// ---------- time away ----------
export const DECAY = { active: { fade: 5, exam: 10 }, paused: { fade: 14, exam: 30 } } as const;
/** Decay starts once there is a checkpoint to fall back to, so nobody can lose their first leg. */
const AT_STAKE = LEG + 1;
export type Health = { state: "fresh" | "fading" | "exam"; days: number; left: number };
export function health(t: Track, now = Date.now()): Health {
  const days = Math.max(0, Math.floor((now - Date.parse(t.last)) / DAY)); const limit = DECAY[t.paused ? "paused" : "active"]; const left = Math.max(0, limit.exam - days);
  if (t.cleared < AT_STAKE) return { state: "fresh", days, left };
  return { state: t.owed || days >= limit.exam ? "exam" : days >= limit.fade ? "fading" : "fresh", days, left: t.owed ? 0 : left };
}
/** Where a failed Retention Exam puts the learner: one checkpoint back. */
export const fallback = (t: Track) => Math.max(0, (Math.ceil(t.cleared / LEG) - 1) * LEG);
export function finishRetention(t: Track, right: number, of: number, now = Date.now()): { track: Track; kept: boolean } {
  const base = { ...t, owed: undefined, last: new Date(now).toISOString(), exams: (t.exams ?? 0) + 1 };
  if (passed("retention", right, of)) return { track: base, kept: true };
  const to = fallback(t); return { kept: false, track: { ...base, epoch: t.epoch + 1, cleared: to, skipped: t.skipped.filter(n => n <= to) } };
}
export const pause = (t: Track, now = Date.now()): Track => ({ ...t, owed: health(t, now).state === "exam" || undefined, paused: new Date(now).toISOString() });
/** Resuming restarts the clock, unless the path was away long enough to owe an exam. */
export function resume(t: Track, now = Date.now()): Track { const owed = health(t, now).state === "exam"; return { ...t, paused: null, owed: owed || undefined, last: owed ? t.last : new Date(now).toISOString() }; }

// ---------- recall ----------
const MIN = 6e4; const GAPS = [1, 3, 7, 14, 30, 60];
export const minutes = (now = Date.now()) => Math.floor(now / MIN);
export function recallAfter(r: Recall | undefined, right: boolean, now = Date.now()): Recall {
  const streak = right ? (r?.[0] ?? 0) + 1 : 0; const wait = right ? GAPS[Math.min(streak, GAPS.length) - 1] * 1440 : 360; return [streak, minutes(now) + wait, minutes(now)];
}
export type Strength = "new" | "shaky" | "learning" | "strong";
export const strength = (r: Recall | undefined): Strength => (!r ? "new" : r[0] === 0 ? "shaky" : r[0] < 3 ? "learning" : "strong");
/** Each term is tracked twice: its definition under its own id, and its real-world situation under "s:" and the id. One shows recall, the other transfer. */
export type Facet = "definition" | "situation";
export const keyOf = (id: string, f: Facet) => (f === "situation" ? `s:${id}` : id);
export const idOf = (key: string) => key.replace(/^s:/, "");
const RANK: Strength[] = ["shaky", "learning", "strong"];
/** The weaker of the two sides, so a term is strong only when both are. */
export function termStrength(t: Track, id: string): Strength { const s = (["definition", "situation"] as const).map(f => strength(t.recall[keyOf(id, f)])); if (s.every(x => x === "new")) return "new"; const known = s.filter(x => x !== "new"); const low = RANK[Math.min(...known.map(x => RANK.indexOf(x)))]; return low === "strong" && known.length < 2 ? "learning" : low; }
/** Terms with any answer on record. */
export const termsMet = (t: Track) => [...new Set(Object.keys(t.recall).map(idOf))];
/** What is due, weakest first, as recall keys. `dueIds` gives the terms behind them, each once. */
export const dueKeys = (t: Track, now = Date.now()) => Object.entries(t.recall).filter(([, r]) => r[1] <= minutes(now)).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).map(([id]) => id);
export const dueIds = (t: Track, now = Date.now()) => [...new Set(dueKeys(t, now).map(idOf))];
