import type { ScenarioRow } from "./types";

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
export function isCorrect(s: ScenarioRow, a: Answer): boolean {
  switch (s.kind) {
    case "log": return same(a, s.payload.answers);
    case "policy": return same(a, s.payload.answers ?? [s.payload.answer]);
    case "map": return a.length === 1 && a[0] === s.payload.answer;
    case "truth": return a.length === 1 && a[0] === Number(s.payload.answer);
    case "match": return a.length === s.payload.pairs.length && a.every((x, i) => x === i || s.payload.pairs[x as number]?.[1] === s.payload.pairs[i][1]);
    case "sequence": return a.length === s.payload.steps.length && a.every((x, i) => x === i);
    case "fill": return fits(String(a[0] ?? ""), s.payload.accept);
    case "command": { const { tokens, answer, alternatives = [] } = s.payload; const words = a.map(i => tokens[i as number]); return [answer, ...alternatives].some(x => x.length === words.length && x.every((t, i) => t === words[i])); }
  }
}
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
