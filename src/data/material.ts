import placement from "../../content/placement.json";
import reasons from "../../content/seed-reasons.json";
import seeds from "../../content/seed-scenarios.json";
import type { Material } from "@bytesized/shared/app/platform";
import { withReasons } from "@bytesized/shared/library";
import { parseAlmanac, parseLessons, parseQuestions, type Draft, type Entry, type Lesson } from "@bytesized/shared/study";
import { OFFICIAL_POINTERS } from "./officialPointers";
import type { Cert, ScenarioRow } from "@bytesized/shared/types";
import { tagsFor } from "@bytesized/shared/vendor";

// Everything bundled for study, read from the text files in content/. Nobody has signed off on these drafts, so reviewed_by stays null and the app says so.
const glob = (files: Record<string, unknown>) => Object.keys(files).sort().map(k => files[k] as string);
function take<T>(texts: string[], read: (t: string) => Draft<T>): T[] { return texts.flatMap(t => { const d = read(t); if (d.errors.length) console.error("Study material:", d.errors); return d.items; }); }
const ENTRIES: Entry[] = take(glob(import.meta.glob("../../content/*/almanac.md", { query: "?raw", import: "default", eager: true })), parseAlmanac);
const LESSONS: Lesson[] = take(glob(import.meta.glob("../../content/*/lessons.md", { query: "?raw", import: "default", eager: true })), parseLessons);
/** Where a question sits in the outline and which reviewer section it rests on, for rows that do not say so themselves. */
const PLACE = placement as Record<string, { at: string[]; src: string[] }>;
const QUESTIONS: ScenarioRow[] = [
  ...withReasons(seeds.map(s => ({ ...s, id: `seed-${s.slug}`, status: "published", reviewed_by: null, payload: { ...s.payload, ...PLACE[s.slug], ...tagsFor(s.cert_code as Cert, PLACE[s.slug].src) } })) as unknown as ScenarioRow[], reasons),
  ...take(glob(import.meta.glob("../../content/*/questions.md", { query: "?raw", import: "default", eager: true })), parseQuestions),
];

const base = { outlines: OFFICIAL_POINTERS, entries: ENTRIES, lessons: LESSONS, questions: QUESTIONS, place: PLACE };
/** The web app carries all of it, so it never changes while the page is open. */
export const material: Material = { base: () => base, watch: () => () => {}, count: () => 4 };
