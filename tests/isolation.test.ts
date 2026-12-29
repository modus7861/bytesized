import { expect, test } from "vitest";
import { materialProblems } from "../scripts/material";
import { backed, checkpointQuestions, levelQuestions, recallQuestions, retentionQuestions } from "../packages/shared/compose";
import { buildStudy, overlaps } from "../packages/shared/library";
import { parseAlmanac, parseLessons, parseQuestions } from "../packages/shared/study";
import type { ScenarioRow } from "../packages/shared/types";
import { breaches, CERTS, reviewerOf, REVIEWERS, TRACK_OF } from "../packages/shared/vendor";
import { base, campaigns, libs, material, study } from "./lib";

test("the build check finds nothing to refuse", () => { expect(materialProblems(material)).toEqual([]); expect(study.quarantine).toEqual([]); expect(overlaps(libs)).toEqual([]); }, 20_000);
test.each(CERTS)("%s: every item has one exam tag, one reviewer and sources of that exam only", c => {
  const t = TRACK_OF[c]; const lib = libs[c];
  for (const x of [...lib.entries, ...lib.lessons, ...lib.questions.map(q => ({ id: q.slug, ...q.payload }))]) { expect(x.vendor_track, x.id).toBe(t); expect(REVIEWERS[x.reviewer_source_id!].track, x.id).toBe(t); expect(x.src!.length, x.id).toBeGreaterThan(0); for (const s of x.src!) expect(REVIEWERS[reviewerOf(s)!].track, `${x.id} ${s}`).toBe(t); }
  for (const q of lib.questions) expect(q.cert_code).toBe(c);
});
test.each(CERTS)("%s: levels, checkpoints, refreshers and Retention Exams never leave the exam", c => {
  const lib = libs[c]; const k = campaigns[c]; const ids = new Set(lib.entries.map(e => e.id));
  const all = [...k.levels.flatMap(l => l.checkpoint ? checkpointQuestions(lib, k, l.n, "i") : levelQuestions(lib, l, "i")), ...[6, 31, k.total].flatMap(n => retentionQuestions(lib, k, n, "i")), ...recallQuestions(lib, c, [...ids].slice(0, 12), "i")];
  for (const q of all) { expect(q.cert_code).toBe(c); expect(backed(lib, q), q.slug).toBe(true); for (const e of q.payload.entries ?? []) expect(ids, q.slug).toContain(e); }
});
test("a mixed or unsourced item is refused when it is read", () => {
  const term = (at: string, src: string) => parseAlmanac(`## Test term | concept | ${at}\nis: A.\nseen: B.\nmyth: C.\ntruth: D.${src ? `\nsrc: ${src}` : ""}`);
  expect(term("C1.1", "cc 1.1").errors).toEqual([]); for (const [at, src] of [["C1.1 S1.1", "cc 1.1"], ["C1.1", "secplus 1.1"], ["C1.1", "cc 1.1; secplus 1.1"], ["C1.1", ""]]) { const d = term(at, src); expect(d.errors.length, `${at} ${src}`).toBeGreaterThan(0); expect(d.items).toEqual([]); }
  expect(parseLessons("## L | Y1.1\nmodel: a\nflow: b > c\ntrap: d\nexample: e\nsrc: rc 1.1").items).toEqual([]);
  expect(parseQuestions("## q | truth | P1.1\ntitle: T\nask: A\ntopic: P1.1\nclaim: C\nanswer: myth\nwhy: W\nsrc: cysa 1.1").items).toEqual([]);
});
test("a server row that rests on another exam is held back at run time, and an old untagged one gets its tags", () => {
  const good = base.questions.find(q => q.cert_code === "CC")!; const { vendor_track: _v, reviewer_source_id: _r, ...plain } = good.payload;
  const rows = [{ ...good, payload: plain }, { ...good, slug: "foreign", payload: { ...good.payload, src: ["secplus 1.1"], reviewer_source_id: "secplus" } }, { ...good, slug: "unknown", payload: { ...plain, at: undefined, src: undefined } }] as ScenarioRow[];
  const s = buildStudy(base, [], rows, []); expect(s.quarantine.map(q => q.id).sort()).toEqual(["foreign", "unknown"]); const own = s.libs.CC.questions.map(q => q.slug); expect(own).toContain(good.slug); expect(own).not.toContain("foreign");
  expect(breaches("isc2_cc", { vendor_track: "isc2_cc", reviewer_source_id: "cc", at: ["C1.1"], src: ["cc 1.1"] }, "As Security+ says")).toHaveLength(1);
});
test("the build stops when a file is tampered with", () => {
  const e = material.base.entries.find(x => x.vendor_track === "isc2_cc")!; const say = (x: Partial<typeof e>) => materialProblems({ ...material, base: { ...material.base, entries: material.base.entries.map(y => (y === e ? { ...e, ...x } : y)) } }).join();
  expect(say({ src: ["secplus 1.1"] })).toContain("another exam's reviewer"); const other = material.base.entries.find(x => x.vendor_track === "security_plus")!; expect(say({ is: other.is })).toContain("repeats");
}, 20_000); // reads every exam three times, which a small machine needs seconds for
