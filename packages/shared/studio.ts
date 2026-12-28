import { activityProblems, checkpointQuestions, entriesAt, lessonAt, levelQuestions, retentionQuestions, type Library } from "./compose";
import type { Campaign } from "./campaign";
import { parsePointers, type Pointers } from "./pointers";
import { parseAlmanac, parseLessons, refOf } from "./study";
import type { Cert, Kind } from "./types";

/** The Content Studio's rules and words. The server checks the role on every write as well. */
export type ReviewState = "review" | "live" | "archived"; export type ReviewRow = { status: string; reviewed_by?: string | null };
export type PackKind = "outline" | "lessons" | "almanac"; export type PackRow = ReviewRow & { id: string; slug: string; title: string; kind: PackKind; payload: { text: string; replace?: boolean }; version: number };
export const reviewState = (r: ReviewRow): ReviewState => r.status === "archived" ? "archived" : r.status === "published" && r.reviewed_by ? "live" : "review";
export const REVIEW_BADGE = { review: ["Needs review", "due", "s-due"], live: ["Reviewed and live", "mastered", "s-ok"], archived: ["Archived", "close", "s-info"] } as const;
export const Q_CHECKS = ["The answer is right, and every other choice is wrong", "The sources support the explanation", "It is original, not copied from a real exam"]; export const P_CHECKS = ["It matches the official material", "The wording is ours, not copied", "I have read the preview from top to bottom"];
export const HOW: Record<Kind, string> = { log: "One line each. Start evidence with * and the rest with -. Add what each line shows after  :: .", command: "parts: the pieces in the right order, separated by  ~ . Add extra: for decoys, each with its reason after  :: , and or: for another right order. order: any accepts every order, and order: rest keeps only the first part in place.", policy: "One option per line. Start right ones with * and wrong ones with -. Add the reason after  :: .", map: "clue: the situation or definition. from: situation or definition. Then the options, right one with *.", truth: "claim: the statement. answer: myth or reality.", match: "One pair per line, starting with -, with the two halves separated by  :: .", sequence: "Number the steps 1. 2. 3. in the right order.", fill: "text: with ___ where the blank goes. accept: every right answer, separated by ; . hint: is optional." };
export const PACK: Record<PackKind, { label: string; how: string }> = { outline: { label: "Exam outline", how: "Domains with their weights, and objectives. Levels, Checkpoints and exam pointers are rebuilt from it." }, lessons: { label: "Lessons", how: "One lesson per objective: model, flow, trap, example and takeaways. A published lesson replaces the draft for its objectives." }, almanac: { label: "Definitions and situations", how: "One entry per term: meaning, situation, myth, correction, parent framework and source. Cards, Almanac pages and generated questions all use it." } };
export function checkPack(kind: PackKind, text: string): { errors: string[]; note: string } {
  if (kind === "outline") { const r = parsePointers(text); return r.ok ? { errors: [], note: `${r.value.name}: ${r.value.domains.length} domains, ${r.value.domains.reduce((n, d) => n + d.objectives.length, 0)} objectives` } : { errors: r.errors, note: "" }; }
  const d = kind === "lessons" ? parseLessons(text) : parseAlmanac(text); return { errors: d.errors, note: `${d.items.length} ${kind === "lessons" ? "lessons" : "terms"} covering ${new Set(d.items.flatMap(x => x.at)).size} objectives` };
}
/** Every activity of an exam, built the way a learner would get it, and what each objective has behind it. */
export function coverage(cert: Cert, lib: Library, k: Campaign, outline: Pointers) {
  const runs = [...k.levels.map(l => ({ name: `Level ${l.n}: ${l.title}`, qs: l.checkpoint ? checkpointQuestions(lib, k, l.n, `check${l.n}`) : levelQuestions(lib, l, `check${l.n}`) })), { name: "Retention Exam", qs: retentionQuestions(lib, k, k.total, "check") }]; const n = runs.map(x => x.qs.length);
  const sizes = [runs.length, Math.min(...n), Math.max(...n)], bad = runs.map(x => ({ name: x.name, problems: activityProblems(x.qs) })).filter(x => x.problems.length);
  const rows = outline.domains.flatMap(d => d.objectives.map(o => { const ref = refOf(cert, o.id); const es = entriesAt(lib, ref); const qs = lib.questions.filter(q => q.cert_code === cert && q.payload.at?.includes(ref)); const l = lessonAt(lib, ref);
    return { o, terms: es.length, based: es.length, written: qs.length, signed: es.filter(e => lib.reviewed.has(e.id)).length + qs.filter(q => q.reviewed_by).length, points: l?.points?.length ?? 0, src: l?.src }; }));
  return { sizes, bad, rows };
}
