import { expect, test } from "vitest";
import { activityProblems, backed, BANK, bankProblems, checkpointBank, isOwn, levelBank, SIZE, tagOf, checkpointLevels, checkpointQuestions, effortOf, entriesAt, entryResults, lessonAt, levelEntries, levelQuestions, recallQuestions, retentionQuestions } from "../packages/shared/compose";
import { topicOf, whyOthers } from "../packages/shared/feedback";
import { builds, isCorrect, isReady, modelAnswer } from "../packages/shared/grade";
import { buildStudy, taught } from "../packages/shared/library";
import { problems } from "../packages/shared/schema";
import { entryText, lessonText, parseAlmanac, parseLessons, parseQuestions, questionText, refOf } from "../packages/shared/study";
import { KINDS, type Cert, type CommandP, type ScenarioRow } from "../packages/shared/types";
import { almanac, CERTS, base, campaigns, lessons, libs, questions, study } from "./lib";

const outlineRefs = (c: Cert) => study.outlines[c].domains.flatMap(d => d.objectives.map(o => refOf(c, o.id)));
test("study files read without errors and terms are unique", () => {
  for (const d of [...almanac, ...lessons, ...questions]) expect(d.errors).toEqual([]);
  for (const c of CERTS) { const lib = libs[c]; const ids = lib.entries.map(e => e.id); expect(new Set(ids).size).toBe(ids.length); const slugs = lib.questions.map(q => q.slug); expect(new Set(slugs).size).toBe(slugs.length);
  for (const e of lib.entries) { for (const n of e.near) expect(ids, `${e.id} near ${n}`).toContain(n); expect(e.seen.toLowerCase(), "a situation must not name its term").not.toContain(e.term.toLowerCase()); } }
});
test("every objective with its own reviewer has one lesson and at least four terms", () => {
  expect(CERTS.flatMap(c => outlineRefs(c).filter(r => !taught(libs[c]).has(r)))).toEqual(["P2.3", "P4.10", "P5.3", "P5.4"]); // these wait for a PenTest+ reviewer
  for (const c of CERTS) { const lib = libs[c]; const refs = outlineRefs(c); for (const r of taught(lib)) { expect(lib.lessons.filter(l => l.at.includes(r)), r).toHaveLength(1); expect(entriesAt(lib, r).length, r).toBeGreaterThanOrEqual(4); }
    for (const x of [...lib.entries, ...lib.lessons]) for (const a of x.at) expect(refs, x.id).toContain(a); for (const q of lib.questions) for (const a of q.payload.at!) expect(refs, q.slug).toContain(a); }
});
test.each(CERTS)("%s: material survives a trip through the reviewer's text format", c => {
  const lib = libs[c];
  const term = new Map(lib.entries.map(e => [e.id, e.term]));
  expect(parseAlmanac(lib.entries.map(e => entryText(e, i => term.get(i)!)).join("\n\n"))).toEqual({ items: lib.entries, errors: [] });
  expect(parseLessons(lib.lessons.map(lessonText).join("\n\n"))).toEqual({ items: lib.lessons, errors: [] });
  for (const q of lib.questions) { const back = parseQuestions(questionText(q)); expect(back.errors, q.slug).toEqual([]); expect(isCorrect(back.items[0], modelAnswer(back.items[0]))).toBe(true); expect(back.items[0].payload.prompt).toBe(q.payload.prompt); expect(back.items[0].kind).toBe(q.kind); expect({ ...back.items[0].payload, at: 0 }, q.slug).toEqual({ ...q.payload, at: 0 }); }
});
const sound = (q: ScenarioRow) => { expect(problems(q), q.slug).toEqual([]); const a = modelAnswer(q); expect(isReady(q, a), q.slug).toBe(true); expect(isCorrect(q, a), q.slug).toBe(true); expect(isCorrect(q, []), q.slug).toBe(false); if (q.kind === "map" || q.kind === "policy") expect(new Set(q.payload.options).size, q.slug).toBe(q.payload.options.length); };
test.each(CERTS)("%s: every level can be played, with varied and valid questions", c => {
  const lib = libs[c]; const k = campaigns[c]; const kinds = new Set<string>();
  for (const l of k.levels) {
    if (!l.checkpoint) { expect(lessonAt(lib, l.ref), l.ref).toBeDefined(); expect(levelEntries(lib, l).length).toBeGreaterThanOrEqual(4); }
    for (const seed of ["a", "b", "c"]) { const qs = l.checkpoint ? checkpointQuestions(lib, k, l.n, seed + l.n) : levelQuestions(lib, l, seed + l.n); expect(qs.length, `${c} ${l.n}`).toBe(l.checkpoint ? 12 : 8); expect(activityProblems(qs), `${c} ${l.n}`).toEqual([]);
      for (const q of qs) { sound(q); kinds.add(q.kind); expect(q.reviewed_by, q.slug).toBeNull(); } }
  }
  expect([...kinds].sort()).toEqual([...KINDS].sort()); 
  const refresh = recallQuestions(lib, c, lib.entries.slice(0, 9).map(e => e.id), "x"); expect(refresh).toHaveLength(5); refresh.forEach(sound);
});
test("typed answers forgive case, spaces and hyphens, but not in operators", () => {
  const f = (accept: string[], v: string) => isCorrect({ kind: "fill", payload: { accept } } as ScenarioRow, [v]);
  expect(f(["Zero-day"], " zero day ")).toBe(true); expect(f(["443"], "443")).toBe(true); expect(f(["-eq"], "eq")).toBe(false); expect(f(["?"], "?")).toBe(true); expect(f(["Phishing"], "fishing")).toBe(false);
});
test("published material replaces drafts without a code change", () => {
  const lib = libs.CC;
  const own = ["Alpha", "Beta", "Gamma", "Delta"].map(t => `## ${t} term | concept | C1.1\nis: Meaning of it.\nseen: A thing happens.\nmyth: Wrong.\ntruth: Right.\nsrc: cc 1.1`).join("\n\n"); const pack = (kind: "almanac" | "lessons" | "outline", text: string, replace = true) => ({ kind, payload: { text, replace }, reviewed_by: "r" });
  const s = buildStudy(base, [pack("almanac", own), pack("lessons", "## New lesson | C1.1\nmodel: a\nflow: b > c\ntrap: d\nexample: e\nsrc: cc 1.1")], [{ ...lib.questions[0], title: "Edited", version: 2 }], [lib.questions[1].slug]);
  expect(entriesAt(s.libs.CC, "C1.1").map(e => e.term)).toEqual(["Alpha term", "Beta term", "Gamma term", "Delta term"]); expect(entriesAt(s.libs.CC, "C1.2").length).toBeGreaterThanOrEqual(4); expect(lessonAt(s.libs.CC, "C1.1")!.title).toBe("New lesson"); expect(s.libs.CC.reviewed.has("alpha-term")).toBe(true);
  expect(s.libs.CC.questions[0].title).toBe("Edited"); expect(s.libs.CC.questions).toHaveLength(lib.questions.length - 1); expect(entriesAt(buildStudy(base, [pack("almanac", own, false)], [], []).libs.CC, "C1.1").length).toBeGreaterThan(4);
  expect(buildStudy(base, [], [{ ...lib.questions[0], title: "Old seed", version: 1, reviewed_by: null }], []).libs.CC.questions[0].title).toBe(lib.questions[0].title); // the first copy on the server is older than what ships with the app
  expect(buildStudy(base, [pack("outline", "# broken")], [], []).campaigns.CC.total).toBe(60);
});
test("a half-right match sends back only what was mixed up", () => {
  const q = { kind: "match", payload: { pairs: [["a", "A"], ["b", "B"], ["c", "C"]], entries: ["x", "y", "z"] } } as unknown as ScenarioRow; expect(entryResults(q, [0, 2, 1])).toEqual([["x", true], ["y", false], ["z", false]]);
  const s = { ...q, payload: { ...q.payload, scene: true } } as ScenarioRow; expect(entryResults(s, [0, 2, 1]).map(([k]) => k)).toEqual(["s:x", "s:y", "s:z"]);
});
test.each(CERTS)("%s: checkpoints draw evenly from the levels before them", c => {
  const lib = libs[c]; const k = campaigns[c]; for (const l of k.levels.filter(l => l.checkpoint)) { const { near, older } = checkpointLevels(k, l.n); expect(near).toHaveLength(4); expect(older).toHaveLength(l.n > 5 ? 4 : 0);
    const refs = new Set([...near, ...older].map(x => x.ref)); const qs = checkpointQuestions(lib, k, l.n, "even"); const on = (q: ScenarioRow) => (q.payload.at ?? []).concat((q.payload.entries ?? []).flatMap(i => lib.entries.find(e => e.id === i)!.at));
    const domains = new Set([...refs].map(r => r.split(".")[0])); expect(qs.filter(q => (q.kind === "sequence" && !q.payload.at) || on(q).some(a => domains.has(a.split(".")[0]))).length, `${c} ${l.n}`).toBeGreaterThanOrEqual(10); // a format that runs dry in its own domain comes from one already cleared
    for (const x of new Set(near.map(n => n.ref))) expect(qs.some(q => on(q).includes(x) || q.payload.misconception_tag === x), `${c} ${l.n} ${x}`).toBe(true); }
});
test.each(CERTS)("%s: Retention Exams use only backed concepts, at average difficulty", c => {
  const lib = libs[c]; const k = campaigns[c]; for (const cleared of [6, 12, 31, k.total]) for (const seed of ["a", "b"]) { const qs = retentionQuestions(lib, k, cleared, seed); expect(activityProblems(qs), `${c} ${cleared}`).toEqual([]); expect(qs).toHaveLength(10);
    for (const q of qs) expect(backed(lib, q), q.slug).toBe(true); const mean = qs.reduce((n, q) => n + effortOf(q), 0) / qs.length; expect(mean).toBeGreaterThanOrEqual(1.8); expect(mean).toBeLessThanOrEqual(2.4); }
});
test.each(CERTS)("%s: every written choice says why, and every answer points to something to refresh", c => {
  const lib = libs[c];
  for (const q of lib.questions) { if (["log", "policy", "map"].includes(q.kind)) expect((q.payload as { why?: string[] }).why?.every(Boolean), q.slug).toBe(true);
    if (q.kind === "command") { const spare = [...q.payload.tokens]; for (const t of q.payload.answer) spare.splice(spare.indexOf(t), 1); for (const t of spare) expect(q.payload.why?.[t], `${q.slug} ${t}`).toBeTruthy(); }
    const t = topicOf(lib, q); expect(t.term ?? t.lesson, `${q.slug}: ${q.payload.misconception_tag}`).toBeDefined(); }
  const of = (k: string) => lib.questions.find(q => q.kind === k)!; expect(whyOthers(lib, of("command"), []).length).toBeGreaterThan(0); const claim = levelQuestions(lib, campaigns[c].levels[0], "x").find(q => q.kind === "truth")!; expect(whyOthers(lib, claim, [0])).toHaveLength(1);
  const s = of("sequence"); const a = modelAnswer(s) as number[]; expect(whyOthers(lib, s, a)).toEqual([]); expect(whyOthers(lib, s, [a[1], a[0], ...a.slice(2)])[0].label).toBe("Step 1");
});
test("every taught objective has its own log, command and ordering question, and every lesson has takeaways", () => {
  for (const c of CERTS) for (const ref of taught(libs[c])) { const lib = libs[c]; const has = (k: string) => lib.questions.some(q => q.kind === k && q.payload.at!.includes(ref)); expect(has("log"), `${ref} log`).toBe(true); expect(has("command"), `${ref} command`).toBe(true); expect(has("sequence") || lessonAt(lib, ref)!.ordered, `${ref} order`).toBe(true); expect(lessonAt(lib, ref)!.points!.length, ref).toBeGreaterThanOrEqual(3); }
});
test.each(CERTS)("%s: every level has 12 or more questions of its own to draw 8 from, and every Checkpoint 20 or more to draw 12 from", c => {
  expect(BANK).toEqual({ level: 12, checkpoint: 20 }); expect(SIZE).toMatchObject({ level: 8, checkpoint: 12, retention: 10 }); const lib = libs[c]; const k = campaigns[c];
  for (const l of k.levels) { const items = l.checkpoint ? checkpointBank(lib, k, l.n) : levelBank(lib, l); expect(bankProblems(items, l.checkpoint ? BANK.checkpoint : BANK.level), `${c} ${l.n}`).toEqual([]); if (!l.checkpoint) expect(items.filter(x => isOwn(lib, x.q, l.ref)).length, `${c} ${l.n} own`).toBeGreaterThanOrEqual(BANK.level); for (const x of items) expect(backed(lib, x.q), `${c} ${l.n} ${x.q.slug}`).toBe(true); }
});
test.each(CERTS)("%s: the next run of a level or a Checkpoint asks something else", c => {
  const lib = libs[c]; const k = campaigns[c]; for (const l of k.levels) { const deal = (seed: string, recent: string[]) => (l.checkpoint ? checkpointQuestions(lib, k, l.n, seed, recent) : levelQuestions(lib, l, seed, recent)).map(q => tagOf(q.id)); const one = deal("a", []), two = deal("b", one); expect(two.filter(t => one.includes(t)), `${c} ${l.n}`).toEqual([]); }
});
test("a command whose parts have no fixed order takes them in any order, and says so", () => {
  const all = CERTS.flatMap(c => libs[c].questions).filter(q => q.kind === "command"); const free = all.filter(q => (q.payload as CommandP).order); expect(free.length).toBeGreaterThan(20);
  for (const q of free) { const p = q.payload as CommandP; const [head, ...rest] = p.answer; expect(builds(p, p.order === "any" ? [...p.answer].reverse() : [head, ...rest.reverse()]), q.slug).toBe(true); if (p.order === "rest" && p.answer.length > 1) expect(builds(p, [p.answer[1], head, ...p.answer.slice(2)]), q.slug).toBe(false); }
  const fixed = all.map(q => q.payload as CommandP).find(p => !p.order)!; expect(builds(fixed, [...fixed.answer].reverse())).toBe(false);
});
