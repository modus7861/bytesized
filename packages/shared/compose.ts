import { idOf, keyOf, LEG, type Campaign, type Level } from "./campaign";
import { LETTER, letterOf, type Entry, type Lesson } from "./study";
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
/** Words that carry meaning, for telling whether two texts say almost the same thing. */
const SMALL = new Set("the and for that with from this are was its who each one can has have not but into when then they their out about which only every".split(" "));
const bags = new Map<string, Set<string>>();
const bag = (s: string) => { let b = bags.get(s); if (!b) { b = new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !SMALL.has(w))); if (bags.size > 6000) bags.clear(); bags.set(s, b); } return b; };
/** The share of words two texts have in common, from 0 to 1. */
export function alike(a: string, b: string): number { const x = bag(a), y = bag(b); let n = 0; for (const w of x) if (y.has(w)) n++; const all = x.size + y.size - n; return all ? n / all : a === b ? 1 : 0; }
const within = (a: string, b: string) => { const x = bag(a), y = bag(b); return x.size > 0 && y.size > 0 && ([...x].every(w => y.has(w)) || [...y].every(w => x.has(w))); };
/** Two terms that must never compete as right and wrong: marked as similar, one named inside the other, or explained in almost the same words. */
export const close = (a: Entry, b: Entry) => a.near.includes(b.id) || b.near.includes(a.id) || within(a.term, b.term) || alike(a.is, b.is) > 0.4 || alike(a.seen, b.seen) > 0.35;
/** Wrong options come from the same exam and never from a term that is too close to call. */
function others(lib: Library, e: Entry, n: number, r: Rand, near: Entry[] = []): Entry[] {
  const ok = (x: Entry) => x.id !== e.id && !close(e, x); const seen = new Set<string>(); const out: Entry[] = [];
  const sibling = lib.entries.filter(x => ok(x) && x.kind === e.kind && x.at.some(a => e.at.includes(a)));
  for (const x of [...shuffle(near.filter(ok), r), ...shuffle(sibling, r), ...shuffle(lib.entries.filter(ok), r)]) { if (out.length === n) break; if (!seen.has(x.id) && !out.some(o => close(o, x))) { seen.add(x.id); out.push(x); } }
  return out;
}

export const make = {
  map(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[], from: "situation" | "definition" = r() < 0.5 ? "situation" : "definition") {
    const opts = shuffle([e, ...others(lib, e, 3, r, near)], r); const s = from === "situation";
    return row(c, lib, "map", `${from[0]}-${e.id}`, s ? "Name what is going on" : "Find the situation", [e.id], { prompt: s ? "Which term fits this situation best?" : "Which situation shows this definition?", clue: s ? e.seen : e.is, from, options: opts.map(x => (s ? x.term : x.seen)), answer: opts.indexOf(e), why: opts.map(x => (s ? x.is : `This shows ${midTerm(x.term)}.`)), scene: true, explanation: `${e.term}: ${e.is}` });
  },
  truth(lib: Library, c: Cert, e: Entry, r: Rand, near: Entry[], roll = r()) {
    if (roll < 0.5) { const real = roll >= 0.25; return row(c, lib, "truth", `${real ? "t" : "m"}-${e.id}`, "Myth or reality?", [e.id], { prompt: `Someone says this about ${midTerm(e.term)}. Is it right?`, claim: real ? e.truth : e.myth, answer: real, explanation: real ? `${e.term}: ${e.is}` : e.truth }); }
    const x = roll < 0.75 ? e : others(lib, e, 1, r, near)[0] ?? e;
    return row(c, lib, "truth", `${x === e ? "r" : "w"}-${e.id}`, "Myth or reality?", [e.id], { prompt: "Does the example match the term?", scene: true, claim: `This is an example of ${midTerm(x.term)}: ${e.seen}`, answer: x === e, explanation: x === e ? `${e.term}: ${e.is}` : `This shows ${midTerm(e.term)}. ${x.term} means: ${x.is}` });
  },
  match(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const pick: Entry[] = []; for (const e of shuffle(set, r)) if (pick.length < 4 && pick.every(p => !close(p, e))) pick.push(e);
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
  /** Shift notes to read like a log. One or two terms are named, and every note that shows one of them counts. */
  log(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const [e, ...rest] = shuffle(set, r); if (!e) return null; const mate = r() < 0.6 ? rest.find(x => !close(e, x)) : undefined; const yes = mate ? [e, mate] : [e];
    const no = others(lib, e, 8, r, set).filter(x => !yes.includes(x) && !yes.some(y => close(y, x))).slice(0, 5 - yes.length); if (no.length < 3) return null; const lines = shuffle([...yes, ...no], r); const answers = lines.flatMap((x, i) => (yes.includes(x) ? [i] : [])); const named = answers.map(i => lines[i]);
    return row(c, lib, "log", `${mate ? "p" : "t"}-${yes.map(x => x.id).sort().join("-")}`, "Read the shift notes", named.map(x => x.id), { scene: true, prompt: mate ? `Mark every note that shows ${midTerm(e.term)} or ${midTerm(mate.term)}.` : `Mark the one note that shows ${midTerm(e.term)}.`, lines: lines.map(x => x.seen), answers, why: lines.map(x => `${x.term}: ${x.is}`), explanation: yes.map(x => `${x.term}: ${x.is}`).join(" ") });
  },
  /** A colleague's notes about several terms, some right and some the usual mix-up. Every note names its term, so each can be judged alone. */
  policy(lib: Library, c: Cert, set: Entry[], r: Rand) {
    const pick: Entry[] = []; for (const e of shuffle(set, r)) if (pick.length < 4 && pick.every(p => !close(p, e))) pick.push(e); if (pick.length < 3) return null;
    const yes = pick.slice(0, pick.length > 3 && r() < 0.4 ? 3 : 2); const opts = shuffle(pick, r); const answers = opts.flatMap((e, i) => (yes.includes(e) ? [i] : []));
    return row(c, lib, "policy", `n-${yes.map(e => e.id).sort().join("-")}`, "Check a colleague's notes", answers.map(i => opts[i].id), { prompt: "A new colleague wrote these notes. Which ones are right? Pick every correct one.", options: opts.map(e => `${e.term}: ${yes.includes(e) ? e.truth : e.myth}`), answer: answers[0], answers, why: opts.map(e => (yes.includes(e) ? `Right. The usual mix-up is another one: ${e.myth}` : e.truth)), explanation: yes.map(e => `${e.term}: ${e.is}`).join(" ") });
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
export const SIZE = { level: 8, checkpoint: 12, retention: 10, refresher: 5, recall: 8 } as const;
/** The fewest different questions a level or a checkpoint must have to draw from, and how many the app tries to line up. */
export const BANK = { level: 12, checkpoint: 20 } as const; const LINE_UP = { level: 24, checkpoint: 36, retention: 30 } as const;
/** Every sitting holds 5 to 12 questions. Levels, checkpoints and exams also use all eight formats, none more than twice. */
export const LIMITS = { min: 5, max: 12, perKind: 2 } as const;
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
/** What a question puts in front of the learner, without its frame. */
const bodyOf = (q: ScenarioRow): string => { const p = q.payload; switch (q.kind) { case "log": return q.payload.lines.join(" "); case "policy": return `${p.prompt} ${q.payload.options.join(" ")}`; case "map": return q.payload.clue; case "truth": return `${q.payload.claim} ${q.payload.answer}`; case "match": return q.payload.pairs.map(x => x[0]).join(" "); case "sequence": return q.payload.steps.join(" "); case "fill": return q.payload.text; case "command": return `${p.prompt} ${q.payload.answer.join(" ")}`; } };
/** Two questions of one format that would feel like the same question. */
export const twins = (a: ScenarioRow, b: ScenarioRow) => a.id === b.id || (a.kind === b.kind && alike(bodyOf(a), bodyOf(b)) >= 0.6);
export type Item = { q: ScenarioRow; slot: number };
/** Lines up different questions in every format. Each round asks every format once, and slots take turns, so no level is left out. */
function bank(b: Bench, slots: Slot[], full: number): Item[] {
  const out: Item[] = []; const taken = new Set<string>(); if (!slots.length) return out; const ok = (q: ScenarioRow) => (b.ok?.(q) ?? true) && !out.some(x => twins(x.q, q));
  for (let round = 0; round < 6 && out.length < full; round++) KINDS.forEach((k, i) => { for (let j = 0; j < slots.length && out.length < full; j++) { const slot = (round * 3 + i + j) % slots.length; const s = slots[slot]; const q = ask({ ...b, ok }, k, round ? { ...s, part: 1, turn: s.turn + round } : s, taken); if (q) { taken.add(q.id); out.push({ q, slot }); return; } } });
  return out;
}
/** What is wrong with a bank: too few questions, a missing format, or two that are nearly the same. */
export function bankProblems(items: Item[], min: number): string[] {
  const out: string[] = []; if (items.length < min) out.push(`${items.length} questions in the bank, and it needs ${min}`); const none = KINDS.filter(k => !items.some(x => x.q.kind === k)); if (none.length) out.push(`Nothing in the bank for: ${none.join(", ")}`);
  items.forEach((x, i) => { const y = items.slice(0, i).find(o => twins(o.q, x.q)); if (y) out.push(`${x.q.slug} is nearly the same as ${y.q.slug}`); }); return out;
}
/** A short stand-in for a question's id, small enough to remember many on a phone. */
export const tagOf = (id: string) => { let h = 5381; for (let i = 0; i < id.length; i++) h = Math.imul(h, 33) ^ id.charCodeAt(i); return (h >>> 0).toString(36); };
/** Draws a sitting from a bank: every format once, then the lighter ones again up to the size. `recent` holds the tags of questions dealt lately, newest first. Those are used only when nothing newer is left. */
function draw(items: Item[], size: number, r: Rand, recent: string[], own: (x: Item) => boolean): ScenarioRow[] {
  const out: Item[] = []; const met = new Set<string>(); const per = new Map<number, number>(); const light: Kind[] = ["map", "match", "policy", "log", "truth"]; const count = (k: Kind) => out.filter(x => x.q.kind === k).length;
  const cost = (x: Item) => { const age = recent.indexOf(tagOf(x.q.id)); return (age < 0 ? 0 : 20 * (1 - age / (recent.length + 1)) + 10) + (per.get(x.slot) ?? 0) * 3 + (x.q.payload.entries ?? []).filter(id => met.has(id)).length * 2 + (own(x) ? 0 : 1) + r(); };
  const take = (k: Kind) => { const best = items.filter(x => x.q.kind === k && !out.includes(x)).map(x => [cost(x), x] as const).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!best) return false; out.push(best); per.set(best.slot, (per.get(best.slot) ?? 0) + 1); best.q.payload.entries?.forEach(id => met.add(id)); return true; };
  for (const k of shuffle(KINDS, r)) take(k); for (const k of [...shuffle(light, r), ...shuffle(KINDS, r)]) if (out.length < size && count(k) < LIMITS.perKind) take(k);
  // Easier formats open, harder ones close, and two of a kind never sit side by side.
  const left = shuffle(out.slice(0, size).map(x => x.q), r).sort((x, y) => effortOf(x) - effortOf(y)); const mixed: ScenarioRow[] = [];
  while (left.length) { const i = left.findIndex(q => q.kind !== mixed.at(-1)?.kind); mixed.push(...left.splice(Math.max(0, i), 1)); }
  return mixed;
}
/** Whether a question is about an objective itself and not review from around it. */
export const isOwn = (lib: Library, q: ScenarioRow, ref: string) => !!q.payload.at?.includes(ref) || !!q.payload.entries?.some(id => lib.entries.find(e => e.id === id)?.at.includes(ref)) || !!(q.id.startsWith(FLOW) && lib.lessons.find(l => l.id === q.id.slice(FLOW.length))?.at.includes(ref));
const slotOf = (lib: Library, l: Level): Slot => ({ ref: l.ref, part: l.part, turn: l.n, entries: levelEntries(lib, l) });
/** Every question a level can ask. It is the same on every device and in every run, so it can be counted and checked. */
export const levelBank = (lib: Library, l: Level): Item[] => bank({ lib, c: LETTER[l.ref[0]], r: seeded(`bank|${l.ref}|${l.n}`) }, [slotOf(lib, l)], LINE_UP.level);
export const levelQuestions = (lib: Library, l: Level, seed: string, recent: string[] = []): ScenarioRow[] => draw(levelBank(lib, l), SIZE.level, seeded(seed), recent, x => isOwn(lib, x.q, l.ref));
/** The levels a checkpoint draws from: the four before it, and a sample of the stretch before those. */
export function checkpointLevels(k: Campaign, n: number): { near: Level[]; older: Level[] } { const plain = k.levels.filter(l => !l.checkpoint); return { near: plain.filter(l => l.n < n && l.n > n - LEG), older: plain.filter(l => l.n <= n - LEG && l.n > n - 2 * LEG) }; }
/** Every question a checkpoint can ask, from its four levels and two of the stretch before. The first checkpoint has nothing before it. */
export function checkpointBank(lib: Library, k: Campaign, n: number): Item[] {
  const r = seeded(`bank|${k.cert}|${n}`); const { near, older } = checkpointLevels(k, n); const any = (l: Level) => ({ ...slotOf(lib, l), part: 1 + Math.floor(r() * 3), turn: Math.floor(r() * 60) });
  return bank({ lib, c: k.cert, r }, [...near.map(any), ...shuffle(older, r).slice(0, 2).map(any)], LINE_UP.checkpoint);
}
export const checkpointQuestions = (lib: Library, k: Campaign, n: number, seed: string, recent: string[] = []): ScenarioRow[] => draw(checkpointBank(lib, k, n), SIZE.checkpoint, seeded(seed), recent, x => x.slot < LEG - 1);
/** Whether the exam's own reviewer stands behind a question and everything in it. */
export function backed(lib: Library, q: ScenarioRow): boolean {
  return !breaches(TRACK_OF[lib.cert], { at: [`${letterOf(lib.cert)}0`], ...q.payload }).length && (q.payload.entries ?? []).every(id => lib.entries.some(e => e.id === id));
}
/** Average difficulty, drawn evenly from everything cleared, and only from concepts that a reviewer document covers. */
export function retentionQuestions(lib: Library, k: Campaign, cleared: number, seed: string, recent: string[] = []): ScenarioRow[] {
  const r = seeded(seed); const done = k.levels.filter(l => !l.checkpoint && l.n <= cleared).map(l => { const s = slotOf(lib, l); return { ...s, part: 1 + Math.floor(r() * 3), turn: Math.floor(r() * 60), }; });
  const step = done.length / SIZE.retention; const slots = done.length <= SIZE.retention ? done : Array.from({ length: SIZE.retention }, (_, i) => done[Math.floor((i + r()) * step)]);
  return draw(bank({ lib, c: k.cert, r, ok: q => backed(lib, q) }, shuffle(slots, r), LINE_UP.retention), SIZE.retention, r, recent, () => true);
}
/** Terms that are due, asked in a different way than a flash card would. Keys marked as situations get a situation, and keys marked as lessons get their order. */
export function recallQuestions(lib: Library, c: Cert, keys: string[], seed: string, size: number = SIZE.refresher): ScenarioRow[] {
  const r = seeded(seed); const by = new Map(lib.entries.map(e => [e.id, e])); const seen = new Set<string>(); const set = keys.flatMap(key => { const e = by.get(idOf(key)); if (!e || seen.has(e.id)) return []; seen.add(e.id); return [{ e, scene: key !== e.id }]; }).slice(0, size); const near = set.map(x => x.e); const flows = keys.filter(k => k.startsWith("l:")).slice(0, 1).flatMap(k => make.sequence(lib, c, lib.lessons.find(l => l.id === k.slice(2))) ?? []);
  return [...flows, ...set.slice(0, size - flows.length).map(({ e, scene }, i) => (scene ? (i % 2 ? make.truth(lib, c, e, r, near, 0.5 + r() / 2) : make.map(lib, c, e, r, near)) : i % 2 ? make.truth(lib, c, e, r, near, r() / 2) : make.fill(lib, c, e) ?? make.truth(lib, c, e, r, near, r() / 2)))];
}
