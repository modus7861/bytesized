import type { CommandP, ScenarioRow } from "./types";

/**
 * An answer in progress. Numbers are positions in the question as stored: marked lines, chosen options, parts or steps in order.
 * match: the right-hand side given to each left-hand side, -1 while empty. truth: 1 for reality, 0 for myth. fill: the typed text.
 */
export type Answer = (number | string)[];

const same = (a: Answer, b: readonly number[]) => a.length === b.length && a.every(x => b.includes(x as number));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/\.$/, "");
/** Spaces and hyphens are forgiven in words, never in short tokens such as -eq, where they carry the meaning. */
export function fits(typed: string, accept: string[]): boolean {
  const t = tidy(typed); if (!t) return false;
  return accept.some(a => { const x = tidy(a); return t === x || (x.length > 3 && /^[a-z][a-z0-9 -]*$/.test(x) && t.replace(/[ -]/g, "") === x.replace(/[ -]/g, "")); });
}
const bare = (s: string) => tidy(s).replace(/[ -]/g, "");
/** How many letters were added, dropped, changed or swapped with a neighbour. */
export function slips(a: string, b: string): number {
  let two: number[] = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const row = [i]; for (let j = 1; j <= b.length; j++) { row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + Number(a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1); } two = one; one = row; }
  return one[b.length];
}
export const apart = (a: string, b: string) => slips(bare(a), bare(b));
/** Knowing the word matters more than spelling it: one slip in a word of five letters, two from nine. Never in short tokens or numbers, never in the first letter, and never when the slip lands as near to another term. */
export function nearly(typed: string, accept: string[], not: string[] = []): boolean {
  const t = bare(typed);
  return accept.some(a => { const x = bare(a); if (x.length < 5 || !/^[a-z]+$/.test(x) || !/^[a-z]+$/.test(t) || t[0] !== x[0]) return false; const n = slips(t, x); return n <= (x.length < 9 ? 1 : 2) && not.every(o => slips(t, bare(o)) > n); });
}
/** The exact wording, when an answer counted as right without matching it. */
export const wording = (typed: string, accept: string[]): string | null => (accept.some(a => tidy(a) === tidy(typed)) ? null : accept[0]);
/** Whether these parts, in this order, make a right answer. Parts that stand side by side, such as the options of a command, may trade places. */
export function builds(p: CommandP, words: string[]): boolean {
  const fits = (x: string[]) => x.length === words.length && x.every((t, i) => t === words[i]); if ([p.answer, ...(p.alternatives ?? [])].some(fits)) return true; if (!p.order || (p.order === "rest" && words[0] !== p.answer[0])) return false;
  return [...p.answer].sort().join("\n") === [...words].sort().join("\n");
}
export function isCorrect(s: ScenarioRow, a: Answer): boolean {
  switch (s.kind) {
    case "log": return same(a, s.payload.answers);
    case "policy": return same(a, s.payload.answers ?? [s.payload.answer]);
    case "map": return a.length === 1 && a[0] === s.payload.answer;
    case "truth": return a.length === 1 && a[0] === Number(s.payload.answer);
    case "match": return a.length === s.payload.pairs.length && a.every((x, i) => x === i || s.payload.pairs[x as number]?.[1] === s.payload.pairs[i][1]);
    case "sequence": return a.length === s.payload.steps.length && a.every((x, i) => x === i);
    case "fill": { const typed = String(a[0] ?? ""); return fits(typed, s.payload.accept) || nearly(typed, s.payload.accept, s.payload.not); }
    case "command": return builds(s.payload, a.map(i => s.payload.tokens[i as number]));
  }
}
/** What the empty answer box says. */
export const partsHint = (p: CommandP) => (p.order === "any" ? "Parts go here, in any order" : p.order === "rest" ? "Start with the command. The options can follow in any order." : "Parts go here, in order");
/** Whether there is enough of an answer to lock in. */
export function isReady(s: ScenarioRow, a: Answer): boolean {
  if (s.kind === "match") return a.length === s.payload.pairs.length && !a.includes(-1);
  if (s.kind === "sequence") return a.length === s.payload.steps.length;
  if (s.kind === "fill") return String(a[0] ?? "").trim().length > 0;
  return a.length > 0;
}
const size = (s: ScenarioRow) => { switch (s.kind) { case "log": return s.payload.lines.length; case "command": return s.payload.tokens.length; case "policy": case "map": return s.payload.options.length; case "truth": return 2; case "match": return s.payload.pairs.length; case "sequence": return s.payload.steps.length; case "fill": return 0; } };
/** Drops anything that does not fit the question, such as a checkpoint saved before it was edited. */
export function cleanAnswer(s: ScenarioRow, v: unknown): Answer {
  if (!Array.isArray(v)) return [];
  if (s.kind === "fill") return typeof v[0] === "string" ? [v[0].slice(0, 200)] : [];
  const max = size(s); const real = v.filter(x => x !== -1);
  if (!real.every(x => Number.isInteger(x) && x >= 0 && x < max) || new Set(real).size !== real.length) return [];
  if (s.kind === "match") return v.length === max ? v : [];
  if (s.kind === "sequence") return v.length === max && real.length === max ? v : [];
  return real.length === v.length ? v : [];
}
/** The model answer in the same form, used to preview a question. */
export function modelAnswer(s: ScenarioRow): Answer {
  switch (s.kind) {
    case "log": return s.payload.answers;
    case "policy": return s.payload.answers ?? [s.payload.answer];
    case "map": return [s.payload.answer];
    case "truth": return [Number(s.payload.answer)];
    case "match": case "sequence": return range(size(s));
    case "fill": return [s.payload.accept[0]];
    case "command": { const left = s.payload.tokens.map((t, i) => ({ t, i })); return s.payload.answer.map(t => left.splice(left.findIndex(x => x.t === t), 1)[0].i); }
  }
}
