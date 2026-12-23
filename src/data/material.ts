import placement from "../../content/placement.json";
import reasons from "../../content/seed-reasons.json";
import seeds from "../../content/seed-scenarios.json";
import { withReasons } from "../../shared/library";
import { parseAlmanac, parseLessons, parseQuestions, type Draft, type Entry, type Lesson } from "../../shared/study";
import type { ScenarioRow } from "../../shared/types";

// Everything bundled for study, read from the text files in content/. Nobody has signed off on these drafts, so reviewed_by stays null and the app says so.
const glob = (files: Record<string, unknown>) => Object.keys(files).sort().map(k => files[k] as string);
function take<T>(texts: string[], read: (t: string) => Draft<T>): T[] { return texts.flatMap(t => { const d = read(t); if (d.errors.length) console.error("Study material:", d.errors); return d.items; }); }
export const ENTRIES: Entry[] = take(glob(import.meta.glob("../../content/almanac/[0-9]*.md", { query: "?raw", import: "default", eager: true })), parseAlmanac);
export const LESSONS: Lesson[] = take(glob(import.meta.glob("../../content/lessons/[0-9]*.md", { query: "?raw", import: "default", eager: true })), parseLessons);
/** Where a question sits in the outline, for rows that do not say so themselves. */
export const PLACE = placement as Record<string, string[]>;
export const QUESTIONS: ScenarioRow[] = [
  ...withReasons(seeds.map(s => ({ ...s, id: `seed-${s.slug}`, status: "published", reviewed_by: null, payload: { ...s.payload, at: PLACE[s.slug] } })) as unknown as ScenarioRow[], reasons),
  ...take(glob(import.meta.glob("../../content/questions/*.md", { query: "?raw", import: "default", eager: true })), parseQuestions),
];
