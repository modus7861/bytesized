import type { Answer } from "./grade";
import { letterOf } from "./study";
import { KINDS, type AttemptEvent, type Cert, type ScenarioRow } from "./types";
import { breaches, CERTS, TRACK_OF } from "./vendor";

/** An activity that is not finished yet. It holds everything needed to put the learner back exactly where they were. */
export type Mode = "level" | "checkpoint" | "retention" | "refresher" | "recall" | "incident";
const MODES: Mode[] = ["level", "checkpoint", "retention", "refresher", "recall", "incident"];
export type Result = { ok: boolean; missed: string[] };
/** What locking in an answer produced. `applied` turns true once progress was saved, so coming back never counts an answer twice. */
export type Lock = { ok: boolean; missed: string[]; event: AttemptEvent; applied: boolean; returns?: string; recovered?: boolean; milestone?: number | null };
/** The question on screen: the answer so far, taps, time spent on it, and the outcome once it is locked in. */
export type Cur = { answer: Answer; taps: number; spent: number; hint?: boolean; lock?: Lock };
export type RunDraft = { v: 1; id: string; key: string; cert: Cert; mode: Mode; n: number; seed: string; ids?: string; /** The very questions that were dealt, so new content never reshuffles a session. */ questions: ScenarioRow[]; results: Result[]; cur: Cur | null; spent: number; started: string; at: string };
/** Where the learner was on a page to read or flip through: open cards, marks, the step held, the scroll position. */
export type ViewDraft = { v: 1; key: string; cert: Cert; view: Record<string, unknown>; at: string };
/** Tells other devices that an activity was finished or started over. */
export type Gone = { v: 1; key: string; cert: Cert; gone: string; at: string };
export type Draft = RunDraft | ViewDraft | Gone;

export const KEEP_DAYS = 14; const DAY = 864e5;
/** Checkpoints and levels have one draft each. The other modes have one per exam. */
export const runKey = (cert: Cert, mode: Mode, n: number) => `${cert}.${mode}.${mode === "level" || mode === "checkpoint" ? n : 0}`;
export const isRun = (d: Draft | undefined | null): d is RunDraft => !!d && "questions" in d;
export const isView = (d: Draft | undefined | null): d is ViewDraft => !!d && "view" in d;
export const isGone = (d: Draft | undefined | null): d is Gone => !!d && "gone" in d;
export const newRun = (x: Pick<RunDraft, "cert" | "mode" | "n" | "questions"> & { id: string; seed: string; ids?: string }, now = Date.now()): RunDraft => ({ v: 1, key: runKey(x.cert, x.mode, x.n), ...x, results: [], cur: null, spent: 0, started: new Date(now).toISOString(), at: new Date(now).toISOString() });
/** How far a draft got: locked answers first, then whether something is on the board. */
const depth = (d: RunDraft) => d.results.length * 4 + (d.cur?.lock ? 2 : d.cur?.answer.length ? 1 : 0);

const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
/** Reads a draft from storage or the server. Anything damaged, or holding a question from another exam, is refused. */
export function readDraft(v: unknown): Draft | null {
  if (!obj(v) || v.v !== 1 || typeof v.key !== "string" || !CERTS.includes(v.cert as Cert) || !v.key.startsWith(`${v.cert}.`) || Number.isNaN(Date.parse(String(v.at)))) return null;
  if (typeof v.gone === "string" || obj(v.view)) return v as unknown as Draft;
  const d = v as unknown as RunDraft; const ok = (r: unknown) => obj(r) && typeof r.ok === "boolean" && Array.isArray(r.missed);
  if (typeof d.id !== "string" || typeof d.seed !== "string" || !MODES.includes(d.mode) || !Array.isArray(d.questions) || !d.questions.length || !Array.isArray(d.results) || d.results.length > d.questions.length || !d.results.every(ok)) return null;
  if (!d.questions.every(q => obj(q) && obj(q.payload) && KINDS.includes(q.kind) && q.cert_code === d.cert && !breaches(TRACK_OF[d.cert], { at: [`${letterOf(d.cert)}0`], ...q.payload }).length)) return null;
  const c = d.cur; const cur = obj(c) && Array.isArray(c.answer) ? { ...(c as Cur), taps: Number(c.taps) || 0, spent: Math.max(0, Number(c.spent) || 0), lock: obj(c.lock) && ok(c.lock) && obj(c.lock.event) ? c.lock : undefined } : null;
  return { ...d, cur, spent: Math.max(0, Number(d.spent) || 0) };
}
/** Two copies of the same activity, from two devices or two stores. The one that got further wins, so partial work is never lost to an older or emptier copy. */
export function pickDraft(a: Draft | null | undefined, b: Draft | null | undefined): Draft | null {
  if (!a || !b) return a ?? b ?? null; const late = Date.parse(b.at) > Date.parse(a.at) ? b : a;
  if (isGone(a) && isRun(b)) return a.gone === b.id ? a : late; if (isGone(b) && isRun(a)) return b.gone === a.id ? b : late;
  if (isRun(a) && isRun(b) && a.id === b.id && depth(a) !== depth(b)) return depth(a) > depth(b) ? a : b;
  return late;
}
/** Exams stay until they are taken: letting one lapse would be a way around a bad start. */
export const stale = (d: Draft, now = Date.now()) => !(isRun(d) && d.mode === "retention") && now - Date.parse(d.at) > (isRun(d) || isGone(d) ? KEEP_DAYS : 2) * DAY;
/** The question a learner returns to, counted from 1. */
export const whereAt = (d: RunDraft) => Math.min(d.questions.length, d.results.length + 1);
