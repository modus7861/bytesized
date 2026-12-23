import { buildCampaign, type Campaign } from "./campaign";
import type { Library } from "./compose";
import { parsePointers, type Pointers } from "./pointers";
import { parseAlmanac, parseLessons, type Entry, type Lesson } from "./study";
import type { Cert, ScenarioRow } from "./types";

/** Joins the bundled drafts with what reviewers have published. Published material always wins, so replacing a draft never needs a code change. */
export type PackInput = { kind: "outline" | "lessons" | "almanac"; payload: { text: string; replace?: boolean }; reviewed_by: string | null };
export type Base = { outlines: Record<Cert, Pointers>; entries: Entry[]; lessons: Lesson[]; questions: ScenarioRow[]; place: Record<string, string[]> };
export type Study = { lib: Library; outlines: Record<Cert, Pointers>; campaigns: Record<Cert, Campaign> };
const without = <T extends { at: string[] }>(items: T[], refs: Set<string>) => items.map(x => ({ ...x, at: x.at.filter(a => !refs.has(a)) })).filter(x => x.at.length);

export function buildStudy(base: Base, packs: PackInput[], rows: ScenarioRow[], gone: string[]): Study {
  const outlines = { ...base.outlines }; let entries = base.entries; let lessons = base.lessons; const reviewed = new Set<string>();
  for (const p of packs) {
    if (p.kind === "outline") { const r = parsePointers(p.payload.text); if (r.ok) outlines[r.value.cert] = r.value; continue; }
    const d = p.kind === "almanac" ? parseAlmanac(p.payload.text) : parseLessons(p.payload.text); if (d.errors.length) continue; // checked before publishing, so this only guards a damaged download
    const refs = new Map<string, number>(); for (const x of d.items) for (const a of x.at) refs.set(a, (refs.get(a) ?? 0) + 1); if (p.reviewed_by) for (const x of d.items) reviewed.add(x.id);
    if (p.kind === "lessons") lessons = [...(d.items as Lesson[]), ...without(lessons, new Set(refs.keys()))];
    else { // "replace" clears the drafts from every objective the file covers well enough to stand alone
      const ids = new Set(d.items.map(x => x.id)); const full = p.payload.replace ? new Set([...refs].filter(([, n]) => n >= 4).map(([a]) => a)) : new Set<string>();
      entries = [...(d.items as Entry[]), ...without(entries.filter(e => !ids.has(e.id)), full)];
    }
  }
  const have = new Set([...rows.map(r => r.slug), ...gone]); const placed = rows.map(r => (r.payload.at ? r : { ...r, payload: { ...r.payload, at: base.place[r.slug] } }) as ScenarioRow);
  const order = new Map(base.questions.map((q, i) => [q.slug, i])); const questions = [...placed, ...base.questions.filter(q => !have.has(q.slug))].sort((a, b) => (order.get(a.slug) ?? 1e6) - (order.get(b.slug) ?? 1e6) || a.title.localeCompare(b.title));
  return { outlines, lib: { entries, lessons, questions, reviewed }, campaigns: Object.fromEntries(Object.entries(outlines).map(([c, p]) => [c, buildCampaign(p)])) as Record<Cert, Campaign> };
}
