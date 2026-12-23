import { expect, test } from "vitest";
import { buildCampaign } from "../shared/campaign";
import { checkpointQuestions, entriesAt, entryResults, lessonAt, levelEntries, levelQuestions, recallQuestions, retentionQuestions } from "../shared/compose";
import { isCorrect, isReady, modelAnswer } from "../shared/grade";
import { buildStudy } from "../shared/library";
import { problems } from "../shared/schema";
import { entryText, lessonText, parseAlmanac, parseLessons, parseQuestions, questionText, refOf } from "../shared/study";
import { KINDS, type ScenarioRow } from "../shared/types";
import { almanac, CERTS, lessons, lib, outline, questions } from "./lib";

test("study files read without errors and terms are unique", () => {
  for (const d of [...almanac, ...lessons, ...questions]) expect(d.errors).toEqual([]);
  const ids = lib.entries.map(e => e.id); expect(new Set(ids).size).toBe(ids.length); const slugs = lib.questions.map(q => q.slug); expect(new Set(slugs).size).toBe(slugs.length);
  for (const e of lib.entries) { for (const n of e.near) expect(ids, `${e.id} near ${n}`).toContain(n); expect(e.seen.toLowerCase(), "a situation must not name its term").not.toContain(e.term.toLowerCase()); }
});
test("every objective of every exam has one lesson and at least four terms", () => {
  const refs = CERTS.flatMap(c => outline(c).domains.flatMap(d => d.objectives.map(o => refOf(c, o.id))));
  for (const r of refs) { expect(lib.lessons.filter(l => l.at.includes(r)), r).toHaveLength(1); expect(entriesAt(lib, r).length, r).toBeGreaterThanOrEqual(4); }
  for (const x of [...lib.entries, ...lib.lessons]) for (const a of x.at) expect(refs, x.id).toContain(a);
  for (const q of lib.questions) for (const a of q.payload.at!) expect(refs, q.slug).toContain(a);
});
test("material survives a trip through the reviewer's text format", () => {
  const term = new Map(lib.entries.map(e => [e.id, e.term]));
  expect(parseAlmanac(lib.entries.map(e => entryText(e, i => term.get(i)!)).join("\n\n"))).toEqual({ items: lib.entries, errors: [] });
  expect(parseLessons(lib.lessons.map(lessonText).join("\n\n"))).toEqual({ items: lib.lessons, errors: [] });
  for (const q of lib.questions) { const back = parseQuestions(questionText(q)); expect(back.errors, q.slug).toEqual([]); expect(isCorrect(back.items[0], modelAnswer(back.items[0]))).toBe(true); expect(back.items[0].payload.prompt).toBe(q.payload.prompt); expect(back.items[0].kind).toBe(q.kind); }
});
const sound = (q: ScenarioRow) => { expect(problems(q), q.slug).toEqual([]); const a = modelAnswer(q); expect(isReady(q, a), q.slug).toBe(true); expect(isCorrect(q, a), q.slug).toBe(true); expect(isCorrect(q, []), q.slug).toBe(false); if (q.kind === "map" || q.kind === "policy") expect(new Set(q.payload.options).size, q.slug).toBe(q.payload.options.length); };
test.each(CERTS)("%s: every level can be played, with varied and valid questions", c => {
  const k = buildCampaign(outline(c)); const kinds = new Set<string>();
  for (const l of k.levels) {
    if (!l.checkpoint) { expect(lessonAt(lib, l.ref), l.ref).toBeDefined(); expect(levelEntries(lib, l).length).toBeGreaterThanOrEqual(4); }
    for (const seed of ["a", "b"]) { const qs = l.checkpoint ? checkpointQuestions(lib, k, l.n, seed + l.n) : levelQuestions(lib, l, seed + l.n); expect(qs.length, `${c} ${l.n}`).toBe(l.checkpoint ? 10 : 6); expect(new Set(qs.map(q => q.id)).size).toBe(qs.length);
      expect(new Set(qs.map(q => q.kind)).size, `${c} ${l.n}`).toBeGreaterThanOrEqual(l.checkpoint ? 4 : 3); for (const q of qs) { sound(q); kinds.add(q.kind); expect(q.reviewed_by, q.slug).toBeNull(); } }
  }
  expect([...kinds].sort()).toEqual([...KINDS].sort()); expect(retentionQuestions(lib, k, 12, "x")).toHaveLength(10);
  const refresh = recallQuestions(lib, c, lib.entries.slice(0, 9).map(e => e.id), "x"); expect(refresh).toHaveLength(5); refresh.forEach(sound);
});
test("typed answers forgive case, spaces and hyphens, but not in operators", () => {
  const f = (accept: string[], v: string) => isCorrect({ kind: "fill", payload: { accept } } as ScenarioRow, [v]);
  expect(f(["Zero-day"], " zero day ")).toBe(true); expect(f(["443"], "443")).toBe(true); expect(f(["-eq"], "eq")).toBe(false); expect(f(["?"], "?")).toBe(true); expect(f(["Phishing"], "fishing")).toBe(false);
});
test("published material replaces drafts without a code change", () => {
  const base = { outlines: Object.fromEntries(CERTS.map(c => [c, outline(c)])) as never, entries: lib.entries, lessons: lib.lessons, questions: lib.questions, place: {} };
  const own = ["Alpha", "Beta", "Gamma", "Delta"].map(t => `## ${t} term | concept | C1.1\nis: Meaning of it.\nseen: A thing happens.\nmyth: Wrong.\ntruth: Right.`).join("\n\n"); const pack = (kind: "almanac" | "lessons" | "outline", text: string, replace = true) => ({ kind, payload: { text, replace }, reviewed_by: "r" });
  const s = buildStudy(base, [pack("almanac", own), pack("lessons", "## New lesson | C1.1\nmodel: a\nflow: b > c\ntrap: d\nexample: e")], [{ ...lib.questions[0], title: "Edited" }], [lib.questions[1].slug]);
  expect(entriesAt(s.lib, "C1.1").map(e => e.term)).toEqual(["Alpha term", "Beta term", "Gamma term", "Delta term"]); expect(entriesAt(s.lib, "C1.2").length).toBeGreaterThanOrEqual(4); expect(lessonAt(s.lib, "C1.1")!.title).toBe("New lesson"); expect(s.lib.reviewed.has("alpha-term")).toBe(true);
  expect(s.lib.questions[0].title).toBe("Edited"); expect(s.lib.questions).toHaveLength(lib.questions.length - 1); expect(entriesAt(buildStudy(base, [pack("almanac", own, false)], [], []).lib, "C1.1").length).toBeGreaterThan(4);
  expect(buildStudy(base, [pack("outline", "# broken")], [], []).campaigns.CC.total).toBe(60);
});
test("a half-right match sends back only what was mixed up", () => {
  const q = { kind: "match", payload: { pairs: [["a", "A"], ["b", "B"], ["c", "C"]], entries: ["x", "y", "z"] } } as unknown as ScenarioRow; expect(entryResults(q, [0, 2, 1])).toEqual([["x", true], ["y", false], ["z", false]]);
});
