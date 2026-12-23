import type { ScenarioRow } from "./types";

/** An answer in progress: line numbers, token positions in order, or the chosen option. Also what a checkpoint stores. */
export type Answer = number[];

export function isCorrect(s: ScenarioRow, a: Answer): boolean {
  if (s.kind === "log") return a.length === s.payload.answers.length && a.every(i => s.payload.answers.includes(i));
  if (s.kind === "policy") return a.length === 1 && a[0] === s.payload.answer;
  const { tokens, answer, alternatives = [] } = s.payload; const words = a.map(i => tokens[i]);
  return [answer, ...alternatives].some(x => x.length === words.length && x.every((t, i) => t === words[i]));
}
/** Drops anything that does not fit the scenario, such as a checkpoint saved before it was edited. */
export function cleanAnswer(s: ScenarioRow, v: unknown): Answer {
  const max = s.kind === "log" ? s.payload.lines.length : s.kind === "command" ? s.payload.tokens.length : s.payload.options.length;
  return Array.isArray(v) && new Set(v).size === v.length && v.every(x => Number.isInteger(x) && x >= 0 && x < max) ? v as number[] : [];
}
/** The model answer in the same form, used to preview a scenario. */
export function modelAnswer(s: ScenarioRow): Answer {
  if (s.kind === "log") return s.payload.answers; if (s.kind === "policy") return [s.payload.answer];
  const left = s.payload.tokens.map((t, i) => ({ t, i }));
  return s.payload.answer.map(t => left.splice(left.findIndex(x => x.t === t), 1)[0].i);
}
