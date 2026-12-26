import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import seeds from "../content/seed-scenarios.json";
import { parsePointers, toMarkdown, type Pointers } from "../packages/shared/pointers";
const FILES = [["CC", "cc.md", 5, 19], ["SEC+", "security-plus.md", 5, 28], ["CYSA+", "cysa-plus.md", 4, 15], ["PT+", "pentest-plus.md", 5, 26]] as const;
const load = (f: string) => readFileSync(`content/official-pointers/${f}`, "utf8"); const must = (t: string): Pointers => { const r = parsePointers(t); if (!r.ok) throw new Error(r.errors.join("; ")); return r.value; };
test.each(FILES)("%s pointers are complete", (cert, file, domains, objectives) => {
  const p = must(load(file)); expect(p.cert).toBe(cert); expect(p.domains).toHaveLength(domains); expect(p.domains.flatMap(d => d.objectives)).toHaveLength(objectives);
  for (const d of p.domains) for (const o of d.objectives) expect(o.id.startsWith(`${d.id}.`)).toBe(true);
});
test.each(FILES)("%s: every bundled incident belongs to a domain", (cert, file) => {
  const tags = must(load(file)).domains.flatMap(d => d.practice); for (const s of seeds.filter(s => s.cert_code === cert)) expect(tags).toContain(s.payload.misconception_tag);
});
test.each(FILES)("%s survives Markdown and JSON round trips", (_c, file) => { const p = must(load(file)); expect(must(toMarkdown(p))).toEqual(p); expect(must(JSON.stringify(p))).toEqual(p); });
test("a bad outline is refused with the reason", () => {
  const cc = load("cc.md"); const bad = (t: string) => { const r = parsePointers(t); return r.ok ? "" : r.errors.join(" "); };
  expect(bad(cc.replace("| 24%", "| 50%"))).toContain("add up to"); expect(bad(cc.replace("code: CC", "code: XX"))).toContain("code must be"); expect(bad(`${cc}\nstray line`)).toContain("cannot be read"); expect(bad(cc.replace("link: https", "link: javascript"))).toContain("https"); expect(bad("{")).toContain("Invalid JSON");
});
