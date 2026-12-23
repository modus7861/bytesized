import { LEG, type Campaign, type Level } from "./campaign";
import { LETTER, type Entry, type EntryKind, type Lesson } from "./study";
import { isCorrect, type Answer } from "./grade";
import type { Cert, Kind, ScenarioRow } from "./types";

/** Builds the questions for a sitting from the almanac, the lessons and the authored bank. A new seed gives a new mix of the same material. */
export type Library = { entries: Entry[]; lessons: Lesson[]; questions: ScenarioRow[]; reviewed: Set<string> };
export type Rand = () => number;
export function seeded(seed: string): Rand { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; let t = Math.imul(h ^ (h >>> 13), 3266489909); t ^= t >>> 16; return (t >>> 0) / 4294967296; }; }
export const shuffle = <T,>(a: readonly T[], r: Rand): T[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export const entriesAt = (lib: Library, ref: string) => lib.entries.filter(e => e.at.includes(ref));
export const lessonAt = (lib: Library, ref: string) => lib.lessons.find(l => l.at.includes(ref));
const inCert = (at: string[], c: Cert) => at.some(a => LETTER[a[0]] === c);

/** The terms one level teaches. Parts walk through the objective, then overlap to review. */
export function levelEntries(lib: Library, l: Level): Entry[] {
  let all = entriesAt(lib, l.ref); const domain = l.ref.split(".")[0] + ".";
  if (all.length < 4) all = [...all, ...lib.entries.filter(e => !all.includes(e) && e.at.some(a => a.startsWith(domain)))].slice(0, 8); // a new objective with little material yet borrows from its domain
  const size = Math.min(all.length, Math.max(4, Math.ceil(all.length / l.parts))); if (all.length <= size) return all;
  const step = l.parts > 1 ? (all.length - size) / (l.parts - 1) : 0; const from = Math.round((l.part - 1) * step); return all.slice(from, from + size);
}

const row = (c: Cert, lib: Library, kind: Kind, key: string, title: string, ids: string[], payload: object): ScenarioRow =>
  ({ id: `gen-${kind}-${key}`, slug: `gen-${kind}-${key}`.slice(0, 120), cert_code: c, title, kind, status: "published", reviewed_by: ids.every(i => lib.reviewed.has(i)) ? "pack" : null, payload: { misconception_tag: ids[0], entries: ids, ...payload } }) as ScenarioRow;
/** Wrong options come from the same exam and never from a term marked as too close to call. */
function others(lib: Library, c: Cert, e: Entry, n: number, r: Rand, near: Entry[] = []): Entry[] {
  const ok = (x: Entry) => x.id !== e.id && !e.near.includes(x.id) && !x.near.includes(e.id); const seen = new Set<string>(); const out: Entry[] = [];
  const sibling = lib.entries.filter(x => ok(x) && x.kind === e.kind && x.at.some(a => e.at.includes(a)));
  for (const x of [...shuffle(near.filter(ok), r), ...shuffle(sibling, r), ...shuffle(lib.entries.filter(x => ok(x) && inCert(x.at, c)), r)]) { if (out.length === n) break; if (!seen.has(x.id)) { seen.add(x.id); out.push(x); } }
  return out;
}
const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const plain = (s: string) => s.replace(/\.$/, "");

export const make = {
  map(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[], from: "situation" | "definition" = r() < 0.5 ? "situation" : "definition") {
    const opts = shuffle([e, ...others(lib, c, e, 3, r, near)], r); const s = from === "situation";
    return row(c, lib, "map", `${from[0]}-${e.id}`, s ? "Name what is going on" : "Find the incident", [e.id], { prompt: s ? "Which term fits this situation best?" : "Which incident shows this definition?", clue: s ? e.seen : e.is, from, options: opts.map(x => (s ? x.term : x.seen)), answer: opts.indexOf(e), why: opts.map(x => (s ? x.is : `This shows ${lower(x.term)}.`)), explanation: `${e.term}: ${e.is}` });
  },
  truth(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[]) {
    const roll = r(); if (roll < 0.5) return row(c, lib, "truth", `m-${e.id}`, "Myth or reality?", [e.id], { prompt: "Is this claim right?", claim: e.myth, answer: false, explanation: e.truth });
    const x = roll < 0.75 ? e : others(lib, c, e, 1, r, near)[0] ?? e;
    return row(c, lib, "truth", `${x === e ? "r" : "w"}-${e.id}`, "Myth or reality?", [e.id], { prompt: "Does the example match the term?", claim: `This is an example of ${lower(x.term)}: ${e.seen}`, answer: x === e, explanation: x === e ? `${e.term}: ${e.is}` : `This shows ${lower(e.term)}. ${x.term} means: ${x.is}` });
  },
  match(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const pick: Entry[] = []; for (const e of shuffle(set, r)) if (pick.length < 4 && pick.every(p => !p.near.includes(e.id) && !e.near.includes(p.id))) pick.push(e);
    if (pick.length < 3) return null; const def = r() < 0.6;
    return row(c, lib, "match", `${def ? "d" : "s"}-${pick.map(e => e.id).sort().join("-")}`, def ? "Match term and meaning" : "Match term and situation", pick.map(e => e.id), { prompt: def ? "Give each meaning its term." : "Give each situation its term.", pairs: pick.map(e => [def ? e.is : e.seen, e.term]), explanation: pick.map(e => `${e.term}: ${e.is}`).join(" ") });
  },
  fill(lib: Library, c: Cert, e: Entry) {
    if (e.term.split(/[ -]/).length > 2 || e.term.length > 22) return null; const letters = e.term.replace(/[^A-Za-z0-9]/g, "").length;
    return row(c, lib, "fill", e.id, "Name it from memory", [e.id], { prompt: "Type the term that fits this definition.", text: `___: ${lower(e.is)}`, accept: [e.term], hint: `Starts with ${e.term[0].toUpperCase()}, ${letters} characters`, explanation: `${e.term}: ${e.is}` });
  },
  sequence(lib: Library, c: Cert, l: Lesson | undefined) {
    if (!l?.ordered || l.flow.length < 4) return null;
    return { ...row(c, lib, "sequence", l.id, l.title, [], { prompt: "Put these in the right order.", steps: l.flow, misconception_tag: l.at.find(a => LETTER[a[0]] === c) ?? l.at[0], explanation: l.model }), reviewed_by: lib.reviewed.has(l.id) ? "pack" : null } as ScenarioRow;
  },
  policy(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const NAME: Partial<Record<EntryKind, string>> = { attack: "attacks or attacker methods", control: "controls that protect", process: "processes people follow", tool: "tools", framework: "frameworks or models", protocol: "protocols" };
    const kinds = shuffle(Object.keys(NAME) as EntryKind[], r).filter(k => { const n = set.filter(e => e.kind === k).length; return n >= 2; }); const k = kinds[0]; if (!k) return null;
    const yes = shuffle(set.filter(e => e.kind === k), r).slice(0, 3); const pool = shuffle(lib.entries.filter(e => inCert(e.at, c) && (k === "attack" ? ["control", "tool", "framework"] : k === "control" ? ["attack", "framework"] : ["attack"]).includes(e.kind) && !yes.includes(e)), r).slice(0, 5 - yes.length);
    const opts = shuffle([...yes, ...pool], r); const answers = opts.flatMap((e, i) => (yes.includes(e) ? [i] : []));
    return row(c, lib, "policy", `${k}-${yes.map(e => e.id).sort().join("-")}`, "Pick every one that fits", answers.map(i => opts[i].id), { prompt: `Which of these are ${NAME[k]}? Pick every correct one.`, options: opts.map(e => e.term), answer: answers[0], answers, why: opts.map(e => e.is), explanation: yes.map(e => `${e.term}: ${e.is}`).join(" ") });
  },
};

/** What an answer says about each term in a generated question. A half-right match only sends back the terms that were mixed up. */
export function entryResults(q: ScenarioRow, a: Answer): [id: string, right: boolean][] {
  const ids = q.payload.entries ?? []; const ok = isCorrect(q, a);
  if (q.kind === "match") return ids.map((id, i) => [id, a[i] === i]);
  if (q.kind === "policy" && q.payload.answers) { const { answers } = q.payload; return ids.map((id, i) => [id, a.includes(answers[i])]); }
  return ids.map(id => [id, ok]);
}

/** How much a type asks of the learner. Early parts lean on 1 and 2, later parts and checkpoints on 2 and 3. */
export const EFFORT: Record<Kind, 1 | 2 | 3> = { truth: 1, map: 1, match: 2, policy: 2, log: 2, sequence: 3, fill: 3, command: 3 };
type Need = { lib: Library; c: Cert; r: Rand; entries: Entry[]; authored: ScenarioRow[]; lessons: (Lesson | undefined)[]; size: number; share: number; hard: 1 | 2 | 3 };
/** Fills a sitting: authored questions first, up to their share, then generated ones, always reaching for the type used least so far. */
function sitting({ lib, c, r, entries, authored, lessons, size, share, hard }: Need): ScenarioRow[] {
  const out: ScenarioRow[] = []; const used = new Map<string, number>(); const seen = new Set<string>(); const add = (q: ScenarioRow | null) => { if (!q || seen.has(q.id)) return false; seen.add(q.id); out.push(q); used.set(q.kind, (used.get(q.kind) ?? 0) + 1); return true; };
  for (const q of authored) { if (out.length >= Math.round(size * share)) break; if ((used.get(q.kind) ?? 0) < 2) add(q); }
  const queue = shuffle(entries, r); let at = 0; const take = () => queue[at++ % queue.length]; const steps = shuffle(lessons, r);
  const order: Kind[] = hard === 1 ? ["map", "truth", "match", "policy", "sequence", "fill"] : hard === 2 ? ["map", "match", "sequence", "truth", "policy", "fill"] : ["fill", "sequence", "match", "map", "policy", "truth"]; let first = true;
  for (let tries = 0; out.length < size && queue.length && tries < size * 12; tries++) {
    const k = [...order].sort((a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0) || order.indexOf(a) - order.indexOf(b))[tries % 3 === 2 && !first ? 1 : 0]; first = false;
    const e = take(); const q = k === "map" ? make.map(lib, c, e, r, entries) : k === "truth" ? make.truth(lib, c, e, r, entries) : k === "match" ? make.match(lib, c, entries, r) : k === "policy" ? make.policy(lib, c, entries, r) : k === "sequence" ? make.sequence(lib, c, steps.pop()) : make.fill(lib, c, e);
    if (!add(q)) used.set(k, (used.get(k) ?? 0) + 0.5); // this type has little left to offer here, so try another sooner
  }
  // Two of a kind in a row feels like a worksheet, so spread them out.
  const left = shuffle(out, r).sort((a, b) => EFFORT[a.kind] - EFFORT[b.kind]); const mixed: ScenarioRow[] = [];
  while (left.length) { const i = left.findIndex(q => q.kind !== mixed.at(-1)?.kind); mixed.push(...left.splice(Math.max(0, i), 1)); }
  return mixed;
}
const bank = (lib: Library, c: Cert, refs: string[]) => lib.questions.filter(q => q.cert_code === c && q.payload.at?.some(a => refs.includes(a)));

export const SIZE = { level: 6, checkpoint: 10, retention: 10, refresher: 5, recall: 8 } as const;
export function levelQuestions(lib: Library, l: Level, seed: string): ScenarioRow[] {
  const c = LETTER[l.ref[0]]; const r = seeded(seed); const mine = bank(lib, c, [l.ref]); const turn = (l.part - 1) * 2; // each part starts further along the bank
  return sitting({ lib, c, r, entries: levelEntries(lib, l), authored: mine.length ? mine.map((_, i) => mine[(i + turn) % mine.length]) : [], lessons: l.part === l.parts ? [lessonAt(lib, l.ref)] : [], size: SIZE.level, share: 0.34, hard: l.part === 1 ? 1 : l.part === l.parts ? 3 : 2 });
}
const unique = <T,>(a: T[]) => [...new Set(a)];
function mix(lib: Library, c: Cert, levels: Level[], r: Rand, size: number, hard: 1 | 2 | 3) {
  const refs = unique(levels.map(l => l.ref)); return sitting({ lib, c, r, entries: unique(levels.flatMap(l => levelEntries(lib, l))), authored: shuffle(bank(lib, c, refs), r), lessons: refs.map(x => lessonAt(lib, x)), size, share: 0.4, hard });
}
/** A checkpoint covers the four levels before it, plus the leg before those. */
export function checkpointQuestions(lib: Library, k: Campaign, n: number, seed: string): ScenarioRow[] {
  const r = seeded(seed); const near = k.levels.filter(l => !l.checkpoint && l.n < n && l.n > n - LEG); const older = k.levels.filter(l => !l.checkpoint && l.n <= n - LEG && l.n > n - 2 * LEG);
  const main = mix(lib, k.cert, near, r, older.length ? SIZE.checkpoint - 2 : SIZE.checkpoint, 2); const ids = new Set(main.map(q => q.id));
  return older.length ? [...main, ...mix(lib, k.cert, older, r, 6, 2).filter(q => !ids.has(q.id)).slice(0, 2)] : main;
}
/** Average difficulty, drawn evenly from everything cleared. */
export function retentionQuestions(lib: Library, k: Campaign, cleared: number, seed: string): ScenarioRow[] {
  const r = seeded(seed); const done = k.levels.filter(l => !l.checkpoint && l.n <= cleared); const picks = done.filter((_, i) => i % Math.max(1, Math.floor(done.length / 8)) === 0); return mix(lib, k.cert, picks, r, SIZE.retention, 2);
}
/** Terms that are due, asked in a different way than a flash card would. */
export function recallQuestions(lib: Library, c: Cert, ids: string[], seed: string, size: number = SIZE.refresher): ScenarioRow[] {
  const r = seeded(seed); const by = new Map(lib.entries.map(e => [e.id, e])); const set = ids.flatMap(i => by.get(i) ?? []).slice(0, size);
  return set.map((e, i) => (i % 3 === 0 ? make.map(lib, c, e, r, set, "situation") : i % 3 === 1 ? make.fill(lib, c, e) ?? make.map(lib, c, e, r, set, "definition") : make.truth(lib, c, e, r, set)));
}
