import { buildCampaign, type Campaign } from "./campaign";
import type { Library } from "./compose";
import { parsePointers, type Pointers } from "./pointers";
import { parseAlmanac, parseLessons, type Entry, type Lesson } from "./study";
import type { Cert, ScenarioRow } from "./types";
import { breaches, CERTS, tagsFor, TRACK_OF, type Quarantined, type Tagged } from "./vendor";

/** Joins the bundled drafts with what reviewers have published. Published material always wins, so replacing a draft never needs a code change. */
export type PackInput = { kind: "outline" | "lessons" | "almanac"; payload: { text: string; replace?: boolean }; reviewed_by: string | null };
export type Base = { outlines: Record<Cert, Pointers>; entries: Entry[]; lessons: Lesson[]; questions: ScenarioRow[]; place: Record<string, { at: string[]; src: string[] }>; /** Objectives known to have material, for an app that holds only part of it. The map is drawn from these, so it never depends on what is downloaded. */ taught?: Partial<Record<Cert, string[]>> };
export type Study = { libs: Record<Cert, Library>; quarantine: Quarantined[]; outlines: Record<Cert, Pointers>; campaigns: Record<Cert, Campaign> };
const without = <T extends { at: string[] }>(items: T[], refs: Set<string>) => items.map(x => ({ ...x, at: x.at.filter(a => !refs.has(a)) })).filter(x => x.at.length);

/** Adds a reason to every choice of the first questions, which were stored before reasons existed. Anything edited since keeps its own words. */
export function withReasons(rows: ScenarioRow[], reasons: Record<string, string[]>): ScenarioRow[] {
  return rows.map(q => { const why = reasons[q.slug]; if (!why || "why" in q.payload) return q; if (q.kind !== "command") return { ...q, payload: { ...q.payload, why } } as ScenarioRow;
    const extra = [...q.payload.tokens]; for (const t of q.payload.answer) extra.splice(extra.indexOf(t), 1); return { ...q, payload: { ...q.payload, why: Object.fromEntries(extra.map((t, i) => [t, why[i]])) } }; });
}
const choices = (q: ScenarioRow) => JSON.stringify(q.kind === "log" ? [q.payload.lines, q.payload.answers] : q.kind === "policy" ? [q.payload.options, q.payload.answer, q.payload.answers] : q.kind === "command" ? [q.payload.tokens, q.payload.answer] : q.kind);

/** All the words of a question, for checking that it never names another exam. */
const wordsOf = (q: ScenarioRow) => { const { vendor_track: _v, reviewer_source_id: _r, src: _s, refs: _f, ...p } = q.payload as Record<string, unknown>; return q.title + JSON.stringify(p); };
/** Rows from the server get their exam tags here, and a row that rests on another exam's reviewer never gets past this point. */
function tag(q: ScenarioRow, base: Base, drafts: Map<string, ScenarioRow>): ScenarioRow {
  const known = base.place[q.slug] ?? drafts.get(q.slug)?.payload; const src = q.payload.src ?? known?.src; return { ...q, payload: { ...tagsFor(q.cert_code, src), ...q.payload, at: q.payload.at ?? known?.at, src } } as ScenarioRow;
}

/** One closed library per exam. Nothing in it can come from, or point to, another exam. */
export function buildStudy(base: Base, packs: PackInput[], rows: ScenarioRow[], gone: string[]): Study {
  const outlines = { ...base.outlines }; const quarantine: Quarantined[] = [];
  const of = <T extends Tagged>(items: T[], c: Cert) => items.filter(x => x.vendor_track === TRACK_OF[c]);
  const clean = <T extends Entry | Lesson>(items: T[], c: Cert, kind: "term" | "lesson") => items.filter(x => { const { src, at, vendor_track, reviewer_source_id, id, near: _n, ...text } = x as T & { near?: string[] }; const reasons = breaches(TRACK_OF[c], { src, at, vendor_track, reviewer_source_id }, Object.values(text).join(" ")); if (reasons.length) quarantine.push({ track: TRACK_OF[c], kind, id, reasons }); return !reasons.length; });
  const shelf = Object.fromEntries(CERTS.map(c => [c, { entries: of(base.entries, c), lessons: of(base.lessons, c), reviewed: new Set<string>() }])) as Record<Cert, { entries: Entry[]; lessons: Lesson[]; reviewed: Set<string> }>;
  for (const p of packs) {
    if (p.kind === "outline") { const r = parsePointers(p.payload.text); if (r.ok) outlines[r.value.cert] = r.value; continue; }
    const d = p.kind === "almanac" ? parseAlmanac(p.payload.text) : parseLessons(p.payload.text); if (d.errors.length) continue; // checked before publishing, so this only guards a damaged download
    for (const c of CERTS) {
      const own = of(d.items as (Entry | Lesson)[], c); if (!own.length) continue; const s = shelf[c];
      const refs = new Map<string, number>(); for (const x of own) for (const a of x.at) refs.set(a, (refs.get(a) ?? 0) + 1); if (p.reviewed_by) for (const x of own) s.reviewed.add(x.id);
      if (p.kind === "lessons") s.lessons = [...(own as Lesson[]), ...without(s.lessons, new Set(refs.keys()))];
      else { // "replace" clears the drafts from every objective the file covers well enough to stand alone
        const ids = new Set(own.map(x => x.id)); const full = p.payload.replace ? new Set([...refs].filter(([, n]) => n >= 4).map(([a]) => a)) : new Set<string>();
        s.entries = [...(own as Entry[]), ...without(s.entries.filter(e => !ids.has(e.id)), full)];
      }
    }
  }
  const have = new Set([...rows.map(r => r.slug), ...gone]); const bundled = new Map(base.questions.map(q => [q.slug, q]));
  /** Drafts that nobody has reviewed or edited on the server follow the wording that ships with the app. */
  const current = (r: ScenarioRow): ScenarioRow => { const b = bundled.get(r.slug); return b && b.kind === r.kind && !r.reviewed_by && (r.version ?? 1) === 1 ? ({ ...r, title: b.title, payload: b.payload } as ScenarioRow) : r; };
  const placed = rows.map(current).map(r => { const b = bundled.get(r.slug); const why = b && !("why" in r.payload) && "why" in b.payload && b.kind === r.kind && choices(b) === choices(r) ? { why: b.payload.why } : {}; const x = tag(r, base, bundled); return { ...x, payload: { ...x.payload, ...why } } as ScenarioRow; });
  const order = new Map(base.questions.map((q, i) => [q.slug, i])); const questions = [...placed, ...base.questions.filter(q => !have.has(q.slug))].sort((a, b) => (order.get(a.slug) ?? 1e6) - (order.get(b.slug) ?? 1e6) || a.title.localeCompare(b.title))
    .filter(q => { const track = TRACK_OF[q.cert_code]; const reasons = breaches(track, q.payload, wordsOf(q)); if (reasons.length) quarantine.push({ track, kind: "question", id: q.slug, reasons }); return !reasons.length; });
  const libs = Object.fromEntries(CERTS.map(c => [c, { cert: c, reviewed: shelf[c].reviewed, entries: clean(shelf[c].entries, c, "term"), lessons: clean(shelf[c].lessons, c, "lesson"), questions: questions.filter(q => q.cert_code === c) }])) as Record<Cert, Library>;
  return { outlines, libs, quarantine, campaigns: Object.fromEntries(CERTS.map(c => [c, buildCampaign(outlines[c], new Set([...(base.taught?.[c] ?? []), ...taught(libs[c])]))])) as Record<Cert, Campaign> };
}
/** The objectives an exam's own reviewer covers. The rest wait for one, and their levels go to the objectives that have material. */
export const taught = (lib: Library) => new Set(lib.lessons.flatMap(l => l.at));
/** Any sentence that two exams have in common. The build refuses it, because each exam must be written from its own reviewer. */
export function overlaps(libs: Record<Cert, Library>): string[] {
  const seen = new Map<string, string>(); const out: string[] = []; const add = (c: Cert, where: string, texts: (string | undefined)[]) => { for (const t of texts) { const k = t?.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (!k || k.split(" ").length < 3) continue; const was = seen.get(k); if (was && !was.startsWith(`${c}:`)) out.push(`${c}: ${where} repeats ${was}`); else seen.set(k, `${c}: ${where}`); } };
  for (const c of CERTS) { for (const e of libs[c].entries) add(c, e.id, [e.is, e.seen, e.myth, e.truth]); for (const l of libs[c].lessons) add(c, l.id, [l.title, l.model, l.trap, l.example, ...(l.points ?? [])]); for (const q of libs[c].questions) add(c, q.slug, [q.payload.explanation]); }
  return out;
}
/** What a campaign holds today, counted from the material itself. */
export function contents(lib: Library, k: Campaign) {
  const refs = new Set(k.levels.map(l => l.ref)); const on = (at?: string[]) => !!at?.some(a => refs.has(a)); const terms = lib.entries.filter(e => on(e.at));
  return { terms: terms.length, lessons: lib.lessons.filter(l => on(l.at)).length, questions: lib.questions.filter(q => q.cert_code === k.cert).length, checked: terms.filter(e => lib.reviewed.has(e.id)).length + lib.questions.filter(q => q.cert_code === k.cert && q.reviewed_by).length };
}
