import { KINDS, type ScenarioRow } from "./types";

const str = (v: unknown, n = 1): v is string => typeof v === "string" && v.trim().length >= n;
const strs = (v: unknown, n = 1): v is string[] => Array.isArray(v) && v.length >= n && v.every(x => str(x));
const ints = (v: unknown, max: number): v is number[] => Array.isArray(v) && v.length > 0 && new Set(v).size === v.length && v.every(i => Number.isInteger(i) && i >= 0 && i < max);
const inPalette = (tokens: string[], answer: string[]) => { const left = [...tokens]; return answer.every(t => { const i = left.indexOf(t); if (i < 0) return false; left.splice(i, 1); return true; }); };

/** Everything wrong with a question, in words a reviewer can act on. Empty means it can be used. */
export function problems(q: Partial<ScenarioRow>): string[] {
  const out: string[] = []; const need = (ok: boolean, msg: string) => { if (!ok) out.push(msg); };
  need(["CC", "SEC+", "CYSA+", "PT+"].includes(q.cert_code as string), "The exam is missing");
  need(str(q.slug) && /^[a-z0-9-]+$/.test(q.slug), "The short name may use only lowercase letters, numbers and hyphens");
  need(str(q.title, 3), "The title is missing");
  if (!KINDS.includes(q.kind as never)) return [...out, `The type must be one of: ${KINDS.join(", ")}`];
  const p = (q.payload ?? {}) as any;
  need(str(p.prompt, 5), "The question text is missing"); need(str(p.explanation, 5), "The explanation is missing"); need(str(p.misconception_tag, 2), "The topic is missing");
  need(p.refs === undefined || strs(p.refs), "Sources must be a list"); need(p.level === undefined || [1, 2, 3].includes(p.level), "The level must be easy, average or hard");
  const reasons = (list: unknown) => need(p.why === undefined || (Array.isArray(p.why) && p.why.length === (list as unknown[] | undefined)?.length && p.why.every((w: unknown) => str(w))), "Give a reason for every choice, or for none");
  switch (q.kind) {
    case "log": need(strs(p.lines, 2), "Add at least two lines"); need(Array.isArray(p.lines) && ints(p.answers, p.lines.length), "Mark at least one line as evidence"); reasons(p.lines); break;
    case "command": need(strs(p.tokens, 2) && strs(p.answer) && [p.answer, ...(p.alternatives ?? [])].every(a => strs(a) && inPalette(p.tokens, a)), "Every answer must be built from the parts"); need(p.order === undefined || p.order === "any" || p.order === "rest", "The order must be any or rest"); break;
    case "policy": need(strs(p.options, 2) && ints(p.answers ?? [p.answer], p.options?.length ?? 0), "Mark the correct options"); reasons(p.options); break;
    case "map": need(str(p.clue, 5), "The clue is missing"); need(strs(p.options, 2) && ints([p.answer], p.options?.length ?? 0), "Mark one correct option"); reasons(p.options); break;
    case "truth": need(str(p.claim, 5), "The claim is missing"); need(typeof p.answer === "boolean", "Say whether the claim is myth or reality"); break;
    case "match": need(Array.isArray(p.pairs) && p.pairs.length >= 3 && p.pairs.every((x: unknown) => strs(x, 2)), "Add at least three pairs"); break;
    case "sequence": need(strs(p.steps, 3) && new Set(p.steps).size === p.steps.length, "Add at least three different steps"); break;
    case "fill": need(str(p.text) && p.text.split("___").length === 2, "Use ___ once to mark the blank"); need(strs(p.accept), "Add at least one accepted answer"); break;
  }
  return out;
}
