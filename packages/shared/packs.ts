import { CUE_NAMES, type Cue } from "./art/cues";
import type { Mood } from "./art/character";
import { buildCampaign, LEG, type Campaign, type Level } from "./campaign";
import { activityProblems, BANK, bankProblems, checkpointBank, checkpointLevels, checkpointQuestions, lessonAt, levelBank, levelQuestions, type Library } from "./compose";
import { buildStudy, contents, taught, type Base } from "./library";
import type { Pointers } from "./pointers";
import { refOf, type Entry, type Lesson } from "./study";
import { KINDS, type Cert, type ScenarioRow } from "./types";
import { breaches, CERTS, REVIEWERS, TRACK_OF, VENDOR_TRACKS, type ReviewerId, type VendorTrack } from "./vendor";

/**
 * Offline packs. Every web build writes them from content/, next to the app: one manifest, one library per exam and one file per level.
 * A level's file is a closed piece of its exam's library: everything the level can show or ask, and nothing from another exam.
 * The same code that deals a level on the web deals it from the file, so nothing here needs a server.
 */
export const PACK_SCHEMA = 1;
/** Rises when an app needs a new version to read what a pack holds, such as a ninth question format. An older app keeps what it has and asks to be updated. */
export type FileRef = { file: string; sha256: string; bytes: number };
export type Activity = FileRef & { n: number; ref: string; title: string; checkpoint: boolean };
export type TrackPacks = {
  vendor_track: VendorTrack; cert: Cert; version: string; reviewer_source_ids: ReviewerId[];
  /** Enough to draw the map and describe the exam before anything is downloaded. */ outline: Pointers; taught: string[]; counts: { terms: number; lessons: number; questions: number; checked: number }; termsAt: Record<string, number>;
  library: FileRef; activities: Activity[];
};
export type Manifest = { schema: number; version: string; app: string; kinds: string[]; cues: Cue[]; tracks: TrackPacks[] };
/** `order` keeps the place each item has in the full library, so pieces join up in the same order everywhere. */
export type Pack = { schema: number; vendor_track: VendorTrack; cert: Cert; /** A level, or 0 for the whole exam. */ n: number; ref: string; reviewer_source_ids: ReviewerId[]; needs: { cues: Cue[]; moods: Mood[] };
  entries: Entry[]; lessons: Lesson[]; questions: ScenarioRow[]; order: { entries: number[]; lessons: number[]; questions: number[] } };

const CUES: Cue[] = ["tap", "lock", "correct", "miss", "mastered", "checkpoint", "milestone", "page", "ready"]; const MOODS: Mood[] = ["curious", "focused", "skeptical", "hyped", "proud", "encouraging", "relieved"];
const domainOf = (ref: string) => ref.split(".")[0] + "."; const inDomains = (at: string[] | undefined, ds: Set<string>) => !!at?.some(a => ds.has(domainOf(a)));
function sealPack(lib: Library, n: number, ref: string, entries: Entry[], lessons: Lesson[], questions: ScenarioRow[]): Pack {
  const place = <T,>(all: T[], some: T[]) => { const set = new Set(some); const items: T[] = [], at: number[] = []; all.forEach((x, i) => { if (set.has(x)) { items.push(x); at.push(i); } }); return [items, at] as const; };
  const [e, eo] = place(lib.entries, entries), [l, lo] = place(lib.lessons, lessons), [q, qo] = place(lib.questions, questions); const ids = [...e, ...l].map(x => x.reviewer_source_id).concat(q.map(x => x.payload.reviewer_source_id!));
  return { schema: PACK_SCHEMA, vendor_track: TRACK_OF[lib.cert], cert: lib.cert, n, ref, reviewer_source_ids: [...new Set(ids)].sort(), needs: { cues: CUES, moods: MOODS }, entries: e, lessons: l, questions: q, order: { entries: eo, lessons: lo, questions: qo } };
}
const libraryOf = (p: Pack): Library => ({ cert: p.cert, entries: p.entries, lessons: p.lessons, questions: p.questions, reviewed: new Set() });
/** Deals the level from the pack alone, many ways over, and lists anything that falls outside the rules. */
export function packProblems(p: Pack, k: Campaign, level: Level, tries = 6): string[] {
  const lib = libraryOf(p); const out = new Set(contentProblems(p)); const need = level.checkpoint ? [...checkpointLevels(k, level.n).near, ...checkpointLevels(k, level.n).older] : [level];
  for (const l of need) if (!lessonAt(lib, l.ref)) out.add(`The lesson for ${l.ref} is missing`);
  for (const x of level.checkpoint ? bankProblems(checkpointBank(lib, k, level.n), BANK.checkpoint) : bankProblems(levelBank(lib, level), BANK.level)) out.add(x);
  for (let i = 0; i < tries; i++) for (const x of activityProblems(level.checkpoint ? checkpointQuestions(lib, k, level.n, `pack${i}`) : levelQuestions(lib, level, `pack${i}`))) out.add(x);
  return [...out];
}
/** Whether a file holds one exam only and nothing this app cannot show. Run when packs are made, and again on the device before one is stored. */
export function contentProblems(p: Pack): string[] {
  const out: string[] = []; if (p?.schema !== PACK_SCHEMA) return [`It is written for version ${p?.schema} of the format`]; if (!VENDOR_TRACKS.includes(p.vendor_track) || TRACK_OF[p.cert] !== p.vendor_track) return ["It names no exam"];
  if (![p.entries, p.lessons, p.questions].every(Array.isArray) || !p.order || (["entries", "lessons", "questions"] as const).some(k => p.order[k]?.length !== p[k].length)) return ["It is incomplete"];
  for (const x of [...p.entries, ...p.lessons]) if (breaches(p.vendor_track, x).length) out.push(`${x.id} belongs to another exam`);
  const ids = new Set(p.entries.map(e => e.id)); for (const q of p.questions) { if (q.cert_code !== p.cert || breaches(p.vendor_track, q.payload).length) out.push(`${q.slug} belongs to another exam`); if (!(KINDS as readonly string[]).includes(q.kind)) out.push(`${q.slug} is a kind of question this app does not know`); if (q.payload.entries?.some(id => !ids.has(id))) out.push(`${q.slug} needs a term that is not here`); }
  for (const id of p.reviewer_source_ids) if (REVIEWERS[id]?.track !== p.vendor_track) out.push(`${id} is a reviewer of another exam`); for (const c of p.needs.cues) if (!CUE_NAMES.includes(c)) out.push(`It needs the sound ${c}`);
  return out;
}
/** The piece of an exam that one level can draw on. */
export function levelPack(lib: Library, k: Campaign, level: Level): Pack {
  const { near, older } = checkpointLevels(k, level.n); const need = level.checkpoint ? [...near, ...older] : [level]; const ds = new Set(need.map(l => domainOf(l.ref)));
  const questions = new Set(lib.questions.filter(q => inDomains(q.payload.at, ds))); for (const kind of KINDS) if (![...questions].some(q => q.kind === kind)) lib.questions.filter(q => q.kind === kind).slice(0, 3).forEach(q => questions.add(q));
  const lessons = new Set(lib.lessons.filter(l => inDomains(l.at, ds))); const named = new Set([...questions].flatMap(q => [...(q.payload.entries ?? []), q.payload.misconception_tag])); const entries = new Set(lib.entries.filter(e => inDomains(e.at, ds) || named.has(e.id)));
  // Wrong options need a few attacks and safeguards to choose from, whatever the domain is about.
  for (const [kind, n] of [["control", 6], ["attack", 5], ["framework", 3], ["tool", 3]] as const) { let have = [...entries].filter(e => e.kind === kind).length; for (const e of lib.entries) if (have < n && e.kind === kind && !entries.has(e)) { entries.add(e); have++; } }
  return sealPack(lib, level.n, level.ref, [...entries], [...lessons], [...questions]);
}
export type Made = { track: Omit<TrackPacks, "library" | "activities" | "version">; library: Pack; levels: { level: Level; pack: Pack }[] };
/** Everything the web build publishes, before it is written out. Throws when a level could not stand on its own. */
export function makePacks(base: Base): Made[] {
  const study = buildStudy(base, [], [], []);
  return CERTS.map(cert => {
    const lib = study.libs[cert], k = study.campaigns[cert], outline = study.outlines[cert]; const library = sealPack(lib, 0, "", lib.entries, lib.lessons, lib.questions); const whole = contentProblems(library); if (whole.length) throw new Error(`${cert}: ${whole.join(". ")}`);
    const levels = k.levels.map(level => { const pack = levelPack(lib, k, level); const bad = packProblems(pack, k, level); if (bad.length) throw new Error(`${cert} level ${level.n} cannot be packed: ${bad.join(". ")}`); return { level, pack }; });
    const termsAt = Object.fromEntries(outline.domains.flatMap(d => d.objectives.map(o => { const ref = refOf(cert, o.id); return [ref, lib.entries.filter(e => e.at.includes(ref)).length]; })));
    return { track: { vendor_track: TRACK_OF[cert], cert, reviewer_source_ids: library.reviewer_source_ids, outline, taught: [...taught(lib)].sort(), counts: contents(lib, k), termsAt }, library, levels };
  });
}

// ---------- on the device ----------
/** Cuts one level out of a whole exam, exactly as the web build does, so the result has the checksum the manifest lists. */
export function cutLevel(t: TrackPacks, whole: Pack, n: number): Pack | null {
  const k = buildCampaign(t.outline, new Set(t.taught)); const level = k.levels[n - 1]; return level ? levelPack(libraryOf(whole), k, level) : null;
}
/** Refuses a manifest this app was not built to read, so an old app keeps working with what it has. */
export function readManifest(v: unknown): Manifest | null {
  const m = v as Manifest; const ref = (f: FileRef | undefined) => !!f && /^[a-z0-9_/.-]+\.json$/.test(f.file) && !f.file.includes("..") && /^[0-9a-f]{64}$/.test(f.sha256) && f.bytes > 0;
  if (!m || m.schema !== PACK_SCHEMA || typeof m.version !== "string" || !Array.isArray(m.tracks) || !m.kinds?.every(k => (KINDS as readonly string[]).includes(k))) return null;
  return m.tracks.length === CERTS.length && m.tracks.every(t => TRACK_OF[t.cert] === t.vendor_track && ref(t.library) && t.activities?.every(ref) && t.outline?.cert === t.cert) ? m : null;
}
/** What a phone has to work with: the outlines from the manifest and the items from every pack it holds. When two packs hold the same item, the one stored last wins. */
export function baseFrom(m: Manifest, packs: Pack[]): Base {
  const pick = <T,>(of: (p: Pack) => T[], at: (p: Pack) => number[], id: (x: T) => string) => { const seen = new Map<string, [number, T]>(); for (const p of packs) { const order = at(p); of(p).forEach((x, i) => seen.set(`${p.cert}|${id(x)}`, [order[i], x])); } return [...seen.values()].sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  return { outlines: Object.fromEntries(m.tracks.map(t => [t.cert, t.outline])) as Base["outlines"], taught: Object.fromEntries(m.tracks.map(t => [t.cert, t.taught])), place: {},
    entries: pick(p => p.entries, p => p.order.entries, x => x.id), lessons: pick(p => p.lessons, p => p.order.lessons, x => x.id), questions: pick(p => p.questions, p => p.order.questions, x => x.slug) };
}
/** Levels that share a leg of the map: four levels and the Checkpoint that closes them. */
export const clusterOf = (t: TrackPacks, n: number) => t.activities.filter(a => Math.ceil(a.n / LEG) === Math.ceil(n / LEG));
export const sizeOf = (files: FileRef[]) => files.reduce((n, f) => n + f.bytes, 0);
/** "1.4 MB", "320 KB". */
export const sizeText = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);
/** Where a file stands on this device. `held` is the checksum of what is stored. */
export type PackState = "none" | "ready" | "stale"; export const packState = (want: FileRef, held?: string | null): PackState => (!held ? "none" : held === want.sha256 ? "ready" : "stale");
