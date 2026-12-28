import { readdirSync, readFileSync } from "node:fs";
import { activityProblems, BANK, bankProblems, checkpointBank, checkpointQuestions, levelBank, levelQuestions, retentionQuestions } from "../packages/shared/compose";
import { buildStudy, overlaps, withReasons, type Base } from "../packages/shared/library";
import { parsePointers, type Pointers } from "../packages/shared/pointers";
import { parseAlmanac, parseLessons, parseQuestions } from "../packages/shared/study";
import type { Cert, ScenarioRow } from "../packages/shared/types";
import { CERTS, tagsFor, TRACK_OF, VENDOR_TRACKS } from "../packages/shared/vendor";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
/** Everything in content/, read the way the app reads it. Used by the build and by the tests. */
export function readMaterial() {
  const files = (name: string) => VENDOR_TRACKS.map(d => read(`content/${d}/${name}.md`)); const errors: string[] = [];
  const almanac = files("almanac").map(parseAlmanac), lessons = files("lessons").map(parseLessons), questions = files("questions").map(parseQuestions);
  for (const d of [...almanac, ...lessons, ...questions]) errors.push(...d.errors);
  // An item must sit in its own exam's folder, so nobody can file a Security+ term under CC by mistake.
  VENDOR_TRACKS.forEach((t, i) => { for (const x of [...almanac[i].items, ...lessons[i].items]) if (x.vendor_track !== t) errors.push(`${x.id} is filed under ${t} but belongs to ${x.vendor_track}`); for (const q of questions[i].items) if (TRACK_OF[q.cert_code] !== t) errors.push(`${q.slug} is filed under ${t} but belongs to ${q.cert_code}`); });
  const place = JSON.parse(read("content/placement.json")) as Base["place"]; const seeds = JSON.parse(read("content/seed-scenarios.json")) as (Omit<ScenarioRow, "id"> & { cert_code: Cert })[];
  const seedRows = withReasons(seeds.map(s => ({ ...s, id: `seed-${s.slug}`, status: "published", reviewed_by: null, payload: { ...s.payload, ...place[s.slug], ...tagsFor(s.cert_code, place[s.slug]?.src) } })) as unknown as ScenarioRow[], JSON.parse(read("content/seed-reasons.json")));
  const outlines = {} as Record<Cert, Pointers>; for (const f of readdirSync(new URL("../content/official-pointers/", import.meta.url)).filter(f => f.endsWith(".md"))) { const r = parsePointers(read(`content/official-pointers/${f}`)); if (r.ok) outlines[r.value.cert] = r.value; }
  const base: Base = { outlines, entries: almanac.flatMap(d => d.items), lessons: lessons.flatMap(d => d.items), questions: [...seedRows, ...questions.flatMap(d => d.items)], place };
  return { almanac, lessons, questions, seedRows, base, errors };
}
/** Why this material may not ship. Empty means every exam stands alone on its own reviewer. */
export function materialProblems(m = readMaterial()): string[] {
  const s = buildStudy(m.base, [], [], []); const out = [...m.errors, ...s.quarantine.map(q => `${q.track} ${q.kind} ${q.id}: ${q.reasons.join(". ")}`), ...overlaps(s.libs)];
  for (const c of CERTS) { const k = s.campaigns[c]; const lib = s.libs[c]; const say = (name: string, list: string[]) => { if (list.length) out.push(`${c} ${name}: ${list.join(". ")}`); };
    for (const l of k.levels) say(`level ${l.n}`, [...(l.checkpoint ? bankProblems(checkpointBank(lib, k, l.n), BANK.checkpoint) : bankProblems(levelBank(lib, l), BANK.level)), ...activityProblems(l.checkpoint ? checkpointQuestions(lib, k, l.n, `build${l.n}`) : levelQuestions(lib, l, `build${l.n}`))]);
    say("Retention Exam", activityProblems(retentionQuestions(lib, k, k.total, "build"))); }
  return out;
}
