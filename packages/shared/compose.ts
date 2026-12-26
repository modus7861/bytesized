import { idOf, keyOf, LEG, type Campaign, type Level } from "./campaign";
import { LETTER, letterOf, type Entry, type EntryKind, type Lesson } from "./study";
import { apart, isCorrect, type Answer } from "./grade";
import { midSentence, midTerm } from "./text";
import { KINDS, type Cert, type Kind, type ScenarioRow } from "./types";
import { breaches, tagsFor, TRACK_OF } from "./vendor";

/** Builds the questions for a sitting from the almanac, the lessons and the authored bank. A new seed gives a new mix of the same material. */
/** Holds one exam only. shared/library.ts builds one per vendor track, so a wrong option, a refresher or an exam question can never come from another. */
export type Library = { cert: Cert; entries: Entry[]; lessons: Lesson[]; questions: ScenarioRow[]; reviewed: Set<string> };
export type Rand = () => number;
export function seeded(seed: string): Rand { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0; let t = Math.imul(h ^ (h >>> 13), 3266489909); t ^= t >>> 16; return (t >>> 0) / 4294967296; }; }
export const shuffle = <T,>(a: readonly T[], r: Rand): T[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

export const entriesAt = (lib: Library, ref: string) => lib.entries.filter(e => e.at.includes(ref));
export const lessonAt = (lib: Library, ref: string) => lib.lessons.find(l => l.at.includes(ref));

/** The terms one level teaches. Parts walk through the objective, then overlap to review. */
export function levelEntries(lib: Library, l: Level): Entry[] {
  let all = entriesAt(lib, l.ref); const domain = l.ref.split(".")[0] + ".";
  if (all.length < 4) all = [...all, ...lib.entries.filter(e => !all.includes(e) && e.at.some(a => a.startsWith(domain)))].slice(0, 8); // a new objective with little material yet borrows from its domain
  const size = Math.min(all.length, Math.max(4, Math.ceil(all.length / l.parts))); if (all.length <= size) return all;
  const step = l.parts > 1 ? (all.length - size) / (l.parts - 1) : 0; const from = Math.round((l.part - 1) * step); return all.slice(from, from + size);
}

const row = (c: Cert, lib: Library, kind: Kind, key: string, title: string, ids: string[], payload: object): ScenarioRow =>
  ({ id: `gen-${kind}-${key}`, slug: `gen-${kind}-${key}`.slice(0, 120), cert_code: c, title, kind, status: "published", reviewed_by: ids.every(i => lib.reviewed.has(i)) ? "pack" : null, payload: { misconception_tag: ids[0], entries: ids, ...proof(lib, c, ids), ...payload } }) as ScenarioRow;
/** A made question inherits its exam and its reviewer sections from the terms in it. */
const proof = (lib: Library, c: Cert, ids: string[]) => { const src = [...new Set(ids.flatMap(id => lib.entries.find(e => e.id === id)?.src ?? []))].slice(0, 3); return src.length ? { ...tagsFor(c, src), src } : {}; };
/** Wrong options come from the same exam and never from a term marked as too close to call. */
function others(lib: Library, e: Entry, n: number, r: Rand, near: Entry[] = []): Entry[] {
  const ok = (x: Entry) => x.id !== e.id && !e.near.includes(x.id) && !x.near.includes(e.id); const seen = new Set<string>(); const out: Entry[] = [];
  const sibling = lib.entries.filter(x => ok(x) && x.kind === e.kind && x.at.some(a => e.at.includes(a)));
  for (const x of [...shuffle(near.filter(ok), r), ...shuffle(sibling, r), ...shuffle(lib.entries.filter(ok), r)]) { if (out.length === n) break; if (!seen.has(x.id)) { seen.add(x.id); out.push(x); } }
  return out;
}

export const make = {
  map(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[], from: "situation" | "definition" = r() < 0.5 ? "situation" : "definition") {
    const opts = shuffle([e, ...others(lib, e, 3, r, near)], r); const s = from === "situation";
    return row(c, lib, "map", `${from[0]}-${e.id}`, s ? "Name what is going on" : "Find the incident", [e.id], { prompt: s ? "Which term fits this situation best?" : "Which incident shows this definition?", clue: s ? e.seen : e.is, from, options: opts.map(x => (s ? x.term : x.seen)), answer: opts.indexOf(e), why: opts.map(x => (s ? x.is : `This shows ${midTerm(x.term)}.`)), scene: true, explanation: `${e.term}: ${e.is}` });
  },
  truth(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[], roll = r()) {
    if (roll < 0.5) return row(c, lib, "truth", `m-${e.id}`, "Myth or reality?", [e.id], { prompt: "Is this claim right?", claim: e.myth, answer: false, explanation: e.truth });
    const x = roll < 0.75 ? e : others(lib, e, 1, r, near)[0] ?? e;
    return row(c, lib, "truth", `${x === e ? "r" : "w"}-${e.id}`, "Myth or reality?", [e.id], { prompt: "Does the example match the term?", scene: true, claim: `This is an example of ${midTerm(x.term)}: ${e.seen}`, answer: x === e, explanation: x === e ? `${e.term}: ${e.is}` : `This shows ${midTerm(e.term)}. ${x.term} means: ${x.is}` });
  },
  match(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const pick: Entry[] = []; for (const e of shuffle(set, r)) if (pick.length < 4 && pick.every(p => !p.near.includes(e.id) && !e.near.includes(p.id))) pick.push(e);
    if (pick.length < 3) return null; const def = r() < 0.6;
    return row(c, lib, "match", `${def ? "d" : "s"}-${pick.map(e => e.id).sort().join("-")}`, def ? "Match term and meaning" : "Match term and situation", pick.map(e => e.id), { scene: !def, prompt: def ? "Give each meaning its term." : "Give each situation its term.", pairs: pick.map(e => [def ? e.is : e.seen, e.term]), explanation: pick.map(e => `${e.term}: ${e.is}`).join(" ") });
  },
  fill(lib: Library, c: Cert, e: Entry) {
    if (e.term.split(/[ -]/).length > 2 || e.term.length > 22) return null; const letters = e.term.replace(/[^A-Za-z0-9]/g, "").length;
    const not = lib.entries.filter(x => x.id !== e.id && /^[a-z -]{5,}$/i.test(e.term) && x.term[0].toLowerCase() === e.term[0].toLowerCase() && Math.abs(x.term.length - e.term.length) < 5 && apart(x.term, e.term) < 5).map(x => x.term);
    return row(c, lib, "fill", e.id, "Name it from memory", [e.id], { prompt: "Type the term that fits this definition.", text: `___: ${midSentence(e.is)}`, accept: [e.term], ...(not.length ? { not } : {}), hint: `Starts with ${e.term[0].toUpperCase()}, ${letters} characters`, explanation: `${e.term}: ${e.is}` });
  },
  sequence(lib: Library, c: Cert, l: Lesson | undefined) {
    if (!l?.ordered || l.flow.length < 4) return null;
    return { ...row(c, lib, "sequence", l.id, l.title, [], { prompt: "Put these in the right order.", steps: l.flow, misconception_tag: l.at[0], ...tagsFor(c, l.src), src: l.src, explanation: l.model }), reviewed_by: lib.reviewed.has(l.id) ? "pack" : null } as ScenarioRow;
  },
  /** Shift notes to read like a log. Early terms are marked by name, and attack terms by telling an attack from a safeguard. */
  log(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const e = shuffle(set, r)[0]; if (!e) return null; const hunt = shuffle(set.filter(x => x.kind === "attack"), r).slice(0, 2); const calm = shuffle(lib.entries.filter(x => x.kind === "control"), r).slice(0, 5 - hunt.length); const spot = hunt.length > 0 && calm.length >= 3 && r() < 0.6;
    const yes = spot ? hunt : [e]; const lines = shuffle([...yes, ...(spot ? calm : others(lib, e, 4, r, set))], r); const answers = lines.flatMap((x, i) => (yes.includes(x) ? [i] : []));
    return row(c, lib, "log", `${spot ? "a" : "t"}-${yes.map(x => x.id).sort().join("-")}`, "Read the shift notes", yes.map(x => x.id), { scene: true, prompt: spot ? "Mark every note that shows an attack at work." : `Mark the note that shows ${midTerm(e.term)}.`, lines: lines.map(x => x.seen), answers, why: lines.map(x => `${x.term}: ${x.is}`), explanation: yes.map(x => `${x.term}: ${x.is}`).join(" ") });
  },
  policy(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const NAME: Partial<Record<EntryKind, string>> = { attack: "attacks or attacker methods", control: "controls that protect", process: "processes people follow", tool: "tools", framework: "frameworks or models", protocol: "protocols" };
    const kinds = shuffle(Object.keys(NAME) as EntryKind[], r).filter(k => { const n = set.filter(e => e.kind === k).length; return n >= 2; }); const k = kinds[0]; if (!k) return null;
    const yes = shuffle(set.filter(e => e.kind === k), r).slice(0, 3); const pool = shuffle(lib.entries.filter(e => (k === "attack" ? ["control", "tool", "framework"] : k === "control" ? ["attack", "framework"] : ["attack"]).includes(e.kind) && !yes.includes(e)), r).slice(0, 5 - yes.length);
    const opts = shuffle([...yes, ...pool], r); const answers = opts.flatMap((e, i) => (yes.includes(e) ? [i] : []));
    return row(c, lib, "policy", `${k}-${yes.map(e => e.id).sort().join("-")}`, "Pick every one that fits", answers.map(i => opts[i].id), { prompt: `Which of these are ${NAME[k]}? Pick every correct one.`, options: opts.map(e => e.term), answer: answers[0], answers, why: opts.map(e => e.is), explanation: yes.map(e => `${e.term}: ${e.is}`).join(" ") });
  },
};

const FLOW = "gen-sequence-";
/** What an answer says about each term, as recall keys: the definition side or the situation side. A half-right match only sends back the terms that were mixed up. */
export function entryResults(q: ScenarioRow, a: Answer): [id: string, right: boolean][] {
  const ids = (q.payload.entries ?? []).map(id => keyOf(id, q.payload.scene ? "situation" : "definition")); const ok = isCorrect(q, a);
  if (!ids.length && q.id.startsWith(FLOW)) return [[`l:${q.id.slice(FLOW.length)}`, ok]]; // an order built from a lesson brings that lesson back
  if (q.kind === "match") return ids.map((id, i) => [id, a[i] === i]);
  if ((q.kind === "policy" || q.kind === "log") && q.payload.answers) { const { answers } = q.payload; return ids.map((id, i) => [id, a.includes(answers[i])]); }
  return ids.map(id => [id, ok]);
}

/** How much a type asks of the learner, unless a reviewer set the level. */
export const EFFORT: Record<Kind, 1 | 2 | 3> = { truth: 1, map: 1, match: 2, policy: 2, log: 2, sequence: 3, fill: 3, command: 3 };
export const effortOf = (q: ScenarioRow) => q.payload.level ?? EFFORT[q.kind];
export const SIZE = { level: 8, checkpoint: 10, retention: 10, refresher: 5, recall: 8 } as const;
/** Every sitting holds 5 to 10 questions. Levels, checkpoints and exams also use all eight formats, none more than twice. */
export const LIMITS = { min: 5, max: 10, perKind: 2 } as const;
export function activityProblems(qs: ScenarioRow[]): string[] {
  const out: string[] = []; const n = (k: Kind) => qs.filter(q => q.kind === k).length; if (qs.length < LIMITS.min || qs.length > LIMITS.max) out.push(`${qs.length} questions, and it needs ${LIMITS.min} to ${LIMITS.max}`);
  const none = KINDS.filter(k => !n(k)); if (none.length) out.push(`Missing formats: ${none.join(", ")}`); const many = KINDS.filter(k => n(k) > LIMITS.perKind); if (many.length) out.push(`Too many of one format: ${many.join(", ")}`);
  if (new Set(qs.map(q => q.id)).size !== qs.length) out.push("The same question appears twice"); return out;
}

/** Where the questions of one slot come from. `ref` is an objective, `part` is how far into it the learner is, `turn` moves the review questions along. */
type Slot = { ref: string; part: number; turn: number; entries: Entry[] };
type Bench = { lib: Library; c: Cert; r: Rand; ok?: (q: ScenarioRow) => boolean };
const num = (ref: string) => Number(ref.split(".")[1]);
/** One question of a given format. The objective's own material comes first, then earlier objectives of the domain as review, then the rest of the exam. */
function ask({ lib, c, r, ok = () => true }: Bench, k: Kind, s: Slot, taken: Set<string>): ScenarioRow | null {
  const free = (q: ScenarioRow | null): q is ScenarioRow => !!q && !taken.has(q.id) && backed(lib, q) && ok(q); const domain = s.ref.split(".")[0] + "."; const all = lib.questions.filter(q => q.kind === k);
  const at = (test: (a: string) => boolean) => all.filter(q => q.payload.at?.some(test)); const order = (a: string) => a.startsWith(domain) && num(a) < num(s.ref);
  const flow = (l: Lesson | undefined) => (k === "sequence" ? [make.sequence(lib, c, l)].filter(free) : []);
  const own = [...flow(lessonAt(lib, s.ref)), ...at(a => a === s.ref)].filter(free);
  if (own[s.part - 1]) return own[s.part - 1];
  const pools = [s.entries, entriesAt(lib, s.ref), lib.entries.filter(e => e.at.some(a => a.startsWith(domain)))];
  if (k !== "command" && k !== "sequence") for (const set of pools) for (const e of shuffle(set, r).slice(0, 12)) {
    const q = k === "map" ? make.map(lib, c, e, r, s.entries) : k === "truth" ? make.truth(lib, c, e, r, s.entries) : k === "fill" ? make.fill(lib, c, e) : k === "match" ? make.match(lib, c, set, r) : k === "log" ? make.log(lib, c, set, r) : make.policy(lib, c, set, r);
    if (free(q)) return q;
  }
  const inside = (test: (a: string) => boolean) => [...lib.lessons.filter(l => l.at.some(test)).flatMap(flow), ...at(test)].filter(free); const pool = new Map([...own, ...inside(order)].map(q => [q.id, q]));
  for (const q of inside(a => a.startsWith(domain) && num(a) > num(s.ref))) if (pool.size < 4) pool.set(q.id, q); // the first objectives of a domain have little behind them, so they look one step ahead
  if (pool.size) return [...pool.values()][s.turn % pool.size];
  return shuffle([...at(a => a.startsWith(domain)), ...all, ...lib.lessons.flatMap(flow)].filter(free), r)[0] ?? null;
}
/** One question per format, plus extras of the lighter formats up to the size. Slots take turns, so no level is left out. */
function sitting(b: Bench, slots: Slot[], size: number): ScenarioRow[] {
  const out: ScenarioRow[] = []; const taken = new Set<string>(); const kinds: Kind[] = [...shuffle(KINDS, b.r), ...shuffle(["map", "match", "policy", "log", "truth"] as Kind[], b.r)].slice(0, size);
  kinds.forEach((k, i) => { for (let j = 0; j < slots.length; j++) { const q = ask(b, k, slots[(i + j) % slots.length], taken); if (q) { taken.add(q.id); out.push(q); return; } } });
  // Easier formats open, harder ones close, and two of a kind never sit side by side.
  const left = shuffle(out, b.r).sort((x, y) => effortOf(x) - effortOf(y)); const mixed: ScenarioRow[] = [];
  while (left.length) { const i = left.findIndex(q => q.kind !== mixed.at(-1)?.kind); mixed.push(...left.splice(Math.max(0, i), 1)); }
  return mixed;
}
const slotOf = (lib: Library, l: Level): Slot => ({ ref: l.ref, part: l.part, turn: l.n, entries: levelEntries(lib, l) });
export const levelQuestions = (lib: Library, l: Level, seed: string): ScenarioRow[] => sitting({ lib, c: LETTER[l.ref[0]], r: seeded(seed) }, [slotOf(lib, l)], SIZE.level);
/** The levels a checkpoint draws from: the four before it, and a sample of the stretch before those. */
export function checkpointLevels(k: Campaign, n: number): { near: Level[]; older: Level[] } { const plain = k.levels.filter(l => !l.checkpoint); return { near: plain.filter(l => l.n < n && l.n > n - LEG), older: plain.filter(l => l.n <= n - LEG && l.n > n - 2 * LEG) }; }
/** Two questions from each of the four levels, and two from the stretch before. The first checkpoint has nothing before it, so its levels share all ten. */
export function checkpointQuestions(lib: Library, k: Campaign, n: number, seed: string): ScenarioRow[] {
  const r = seeded(seed); const { near, older } = checkpointLevels(k, n); const any = (l: Level) => ({ ...slotOf(lib, l), part: 1 + Math.floor(r() * 3), turn: Math.floor(r() * 60) }); const a = shuffle(near, r).map(any); const b = shuffle(older, r).slice(0, 2).map(any);
  return sitting({ lib, c: k.cert, r }, b.length ? [...a, b[0], ...a, b[1] ?? b[0]] : a, SIZE.checkpoint);
}
/** Whether the exam's own reviewer stands behind a question and everything in it. */
export function backed(lib: Library, q: ScenarioRow): boolean {
  return !breaches(TRACK_OF[lib.cert], { at: [`${letterOf(lib.cert)}0`], ...q.payload }).length && (q.payload.entries ?? []).every(id => lib.entries.some(e => e.id === id));
}
/** Average difficulty, drawn evenly from everything cleared, and only from concepts that a reviewer document covers. */
export function retentionQuestions(lib: Library, k: Campaign, cleared: number, seed: string): ScenarioRow[] {
  const r = seeded(seed); const done = k.levels.filter(l => !l.checkpoint && l.n <= cleared).map(l => { const s = slotOf(lib, l); return { ...s, part: 1 + Math.floor(r() * 3), turn: Math.floor(r() * 60), }; });
  const step = done.length / SIZE.retention; const slots = done.length <= SIZE.retention ? done : Array.from({ length: SIZE.retention }, (_, i) => done[Math.floor((i + r()) * step)]);
  return sitting({ lib, c: k.cert, r, ok: q => backed(lib, q) }, shuffle(slots, r), SIZE.retention);
}
/** Terms that are due, asked in a different way than a flash card would. Keys marked as situations get a situation, and keys marked as lessons get their order. */
export function recallQuestions(lib: Library, c: Cert, keys: string[], seed: string, size: number = SIZE.refresher): ScenarioRow[] {
  const r = seeded(seed); const by = new Map(lib.entries.map(e => [e.id, e])); const seen = new Set<string>(); const set = keys.flatMap(key => { const e = by.get(idOf(key)); if (!e || seen.has(e.id)) return []; seen.add(e.id); return [{ e, scene: key !== e.id }]; }).slice(0, size); const near = set.map(x => x.e); const flows = keys.filter(k => k.startsWith("l:")).slice(0, 1).flatMap(k => make.sequence(lib, c, lib.lessons.find(l => l.id === k.slice(2))) ?? []);
  return [...flows, ...set.slice(0, size - flows.length).map(({ e, scene }, i) => (scene ? (i % 2 ? make.truth(lib, c, e, r, near, 0.5 + r() / 2) : make.map(lib, c, e, r, near)) : i % 2 ? make.truth(lib, c, e, r, near, 0) : make.fill(lib, c, e) ?? make.truth(lib, c, e, r, near, 0)))];
}
