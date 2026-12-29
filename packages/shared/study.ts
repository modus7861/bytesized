import { problems } from "./schema";
import { KINDS, type Cert, type Kind, type ScenarioRow } from "./types";
import { LETTER, REVIEWERS, breaches, reviewerOf, tagsFor, type Tagged } from "./vendor";
export { LETTER, sourceLabel } from "./vendor";

/**
 * The readable text format for study material: almanac entries, lessons and questions.
 * Reviewers write it, the bundled drafts use it, and the studio reads and shows it. No browser APIs, so a mobile app can use it.
 */
export const letterOf = (c: Cert) => Object.keys(LETTER).find(k => LETTER[k] === c)!;
/** "S2.4" is Security+ objective 2.4. */
export const refOf = (c: Cert, objective: string) => letterOf(c) + objective;

export const ENTRY_KINDS = ["concept", "attack", "control", "protocol", "tool", "process", "framework"] as const;
export type EntryKind = (typeof ENTRY_KINDS)[number];
export type Entry = Tagged & { id: string; term: string; kind: EntryKind; at: string[]; is: string; seen: string; myth: string; truth: string; near: string[]; /** Where it sits in a parent framework, such as "NIST CSF 2.0: Protect". */ up?: string; src: string[] };
export type Lesson = Tagged & { id: string; title: string; at: string[]; model: string; flow: string[]; ordered: boolean; trap: string; example: string; /** Takeaways, one short line each. */ points?: string[]; src: string[] };
export type Draft<T> = { items: T[]; errors: string[] };

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const LEVELS = ["easy", "average", "hard"] as const;
const REF = /^[CSYP]\d+\.\d+$/;
type Block = { head: string[]; line: number; fields: Record<string, string[]>; items: { mark: string; text: string }[] };

function blocks(text: string, errors: string[]): Block[] {
  const out: Block[] = []; let b: Block | null = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(); if (!l) return; let m: RegExpMatchArray | null;
    if ((m = l.match(/^## (.+)$/))) out.push(b = { head: m[1].split(" | ").map(x => x.trim()), line: i + 1, fields: {}, items: [] });
    else if (!b) { if (!l.startsWith("#")) errors.push(`Line ${i + 1} comes before the first heading`); }
    else if ((m = l.match(/^(\*|-|\d+\.) (.+)$/))) b.items.push({ mark: m[1], text: m[2] });
    else if ((m = l.match(/^([a-z]+): (.+)$/))) (b.fields[m[1]] ??= []).push(m[2].trim());
    else errors.push(`Line ${i + 1} cannot be read: ${l.slice(0, 50)}`);
  });
  return out;
}
const places = (v: string | undefined, name: string, errors: string[]) => { const at = (v ?? "").split(/\s+/).filter(Boolean); if (!at.length || !at.every(x => REF.test(x))) errors.push(`${name}: list exam objectives such as S2.4`); return at; };
const list = (v: string | undefined, by = ";") => (v ?? "").split(by).map(x => x.trim()).filter(Boolean);

/** Every item must name a section of its own exam's reviewer. Anything mixed is refused here, before it can reach a learner. */
const sealed = (f: Record<string, string[]>, at: string[], name: string, errors: string[], text: string): Tagged & { src: string[] } => {
  const src = list(f.src?.[0]); if (!src.length) errors.push(`${name}: add src, the reviewer section it comes from, such as "cc 1.1"`); else if (!src.every(reviewerOf)) errors.push(`${name}: write sources as ${Object.keys(REVIEWERS).join(", ")} and a section, such as "cc 1.1"`);
  const cert = LETTER[at[0]?.[0]] ?? "CC"; const x = { ...tagsFor(cert, src), src }; if (src.length && at.length) for (const b of breaches(x.vendor_track, { ...x, at }, text)) errors.push(`${name}: ${b}`); return x;
};
const whole = (x: Tagged & { at: string[]; src: string[] }) => !breaches(x.vendor_track, x).length;

export function parseAlmanac(text: string): Draft<Entry> {
  const errors: string[] = []; const seen = new Set<string>();
  const items = blocks(text, errors).map(({ head: [term, kind, at], fields: f }) => {
    const id = slugify(term); if (seen.has(id)) errors.push(`${term} appears twice`); seen.add(id);
    if (!ENTRY_KINDS.includes(kind as EntryKind)) errors.push(`${term}: the kind must be one of ${ENTRY_KINDS.join(", ")}`);
    const where = places(at, term, errors); for (const k of ["is", "seen", "myth", "truth"]) if (!f[k]) errors.push(`${term}: "${k}" is missing`);
    return { id, term, kind: kind as EntryKind, at: where, is: f.is?.[0] ?? "", seen: f.seen?.[0] ?? "", myth: f.myth?.[0] ?? "", truth: f.truth?.[0] ?? "", near: list(f.near?.[0]).map(slugify), ...(f.up ? { up: f.up[0] } : {}), ...sealed(f, where, term, errors, [term, f.is, f.seen, f.myth, f.truth].join(" ")) };
  });
  if (!items.length) errors.push("No entries found"); return { items: items.filter(whole), errors };
}
export function parseLessons(text: string): Draft<Lesson> {
  const errors: string[] = [];
  const items = blocks(text, errors).map(({ head: [title, at], fields: f }) => {
    for (const k of ["model", "flow", "trap", "example"]) if (!f[k]) errors.push(`${title}: "${k}" is missing`);
    const where = places(at, title, errors); const flow = f.flow?.[0] ?? ""; const ordered = flow.includes(" > ");
    return { id: slugify(title), title, at: where, model: f.model?.[0] ?? "", flow: list(flow, ordered ? " > " : " + "), ordered, trap: f.trap?.[0] ?? "", example: f.example?.[0] ?? "", ...(f.point ? { points: f.point } : {}), ...sealed(f, where, title, errors, Object.values(f).flat().join(" ")) };
  });
  if (!items.length) errors.push("No lessons found"); return { items: items.filter(whole), errors };
}

const REASON = " :: ";
/** A question belongs to one exam. Its letter is kept in the short name, so progress saved before stays valid. */
export function parseQuestions(text: string): Draft<ScenarioRow> {
  const errors: string[] = []; const items: ScenarioRow[] = [];
  for (const { head: [slug, kind, where], fields: f, items: li } of blocks(text, errors)) {
    const at = places(where, slug, errors); const cut = li.map(x => x.text.split(REASON)); const right = li.flatMap((x, i) => x.mark === "*" ? [i] : []); const parts = (v: string) => list(v, " ~ "); const answer = parts(f.parts?.[0] ?? "");
    const reasons = cut.some(c => c[1]) ? { why: cut.map(c => c[1] ?? "") } : {}; const extra = parts(f.extra?.[0] ?? "").map(x => x.split(REASON));
    const own = { log: () => ({ lines: cut.map(c => c[0]), answers: right, ...reasons }), command: () => ({ tokens: [...answer, ...extra.map(x => x[0])], answer, ...(f.or ? { alternatives: f.or.map(parts) } : {}), ...(f.order ? { order: f.order[0] as "any" | "rest" } : {}), ...(extra.some(x => x[1]) ? { why: Object.fromEntries(extra.filter(x => x[1])) } : {}) }),
      policy: () => ({ options: cut.map(c => c[0]), answer: right[0], ...(right.length > 1 ? { answers: right } : {}), ...reasons }),
      map: () => ({ clue: f.clue?.[0], from: f.from?.[0] === "definition" ? "definition" : "situation", options: cut.map(c => c[0]), answer: right[0], ...reasons }),
      truth: () => ({ claim: f.claim?.[0], answer: f.answer?.[0] === "reality" ? true : f.answer?.[0] === "myth" ? false : undefined }),
      match: () => ({ pairs: cut }), sequence: () => ({ steps: li.map(x => x.text) }), fill: () => ({ text: f.text?.[0], accept: list(f.accept?.[0]), ...(f.hint ? { hint: f.hint[0] } : {}) }) }[kind as Kind]?.();
    if (!own) { errors.push(`${slug}: the type must be one of ${KINDS.join(", ")}`); continue; }
    const grade = LEVELS.indexOf(f.level?.[0] as never) + 1; if (f.level && !grade) errors.push(`${slug}: the level must be ${LEVELS.join(", ")}`); if (!at.length) continue; const tags = sealed(f, at, slug, errors, [...Object.values(f).flat(), ...li.map(x => x.text)].join(" "));
    { const c = LETTER[at[0][0]]; const here = at; const s = `${slug}-${letterOf(c).toLowerCase()}`;
      const row = { id: `seed-${s}`, slug: s, cert_code: c, title: f.title?.[0] ?? "", kind, status: "published", reviewed_by: null,
        payload: { prompt: f.ask?.[0], ...own, misconception_tag: f.topic?.[0] ?? here[0], explanation: f.why?.[0], ...(f.refs ? { refs: list(f.refs[0]) } : {}), ...(grade ? { level: grade } : {}), ...tags, at: here } } as ScenarioRow;
      const bad = problems(row); if (bad.length) { errors.push(...bad.map(b => `${slug}: ${b}`)); continue; } items.push(row);
    }
  }
  if (!items.length && !errors.length) errors.push("No questions found"); return { items, errors };
}

const line = (k: string, v?: string | null) => (v ? [`${k}: ${v}`] : []);
export const entryText = (e: Entry, termOf = (id: string) => id) => [`## ${e.term} | ${e.kind} | ${e.at.join(" ")}`, `is: ${e.is}`, `seen: ${e.seen}`, ...line("near", e.near.map(termOf).join("; ")), `myth: ${e.myth}`, `truth: ${e.truth}`, ...line("up", e.up), ...line("src", e.src.join("; "))].join("\n");
export const lessonText = (l: Lesson) => [`## ${l.title} | ${l.at.join(" ")}`, `model: ${l.model}`, `flow: ${l.flow.join(l.ordered ? " > " : " + ")}`, `trap: ${l.trap}`, `example: ${l.example}`, ...(l.points ?? []).map(p => `point: ${p}`), ...line("src", l.src.join("; "))].join("\n");
export function questionText(q: ScenarioRow, fallbackAt: string[] = []): string {
  const p = q.payload; const tail = `-${letterOf(q.cert_code).toLowerCase()}`; const at = p.at ?? fallbackAt; const mark = (on: boolean, t: string, why?: string) => `${on ? "*" : "-"} ${t}${why ? REASON + why : ""}`;
  const own = (): string[] => { switch (q.kind) {
    case "log": return q.payload.lines.map((l, i) => mark(q.payload.answers.includes(i), l, q.payload.why?.[i]));
    case "policy": return q.payload.options.map((o, i) => mark((q.payload.answers ?? [q.payload.answer]).includes(i), o, q.payload.why?.[i]));
    case "map": return [`clue: ${q.payload.clue}`, `from: ${q.payload.from}`, ...q.payload.options.map((o, i) => mark(q.payload.answer === i, o, q.payload.why?.[i]))];
    case "truth": return [`claim: ${q.payload.claim}`, `answer: ${q.payload.answer ? "reality" : "myth"}`];
    case "match": return q.payload.pairs.map(x => `- ${x.join(REASON)}`);
    case "sequence": return q.payload.steps.map((s, i) => `${i + 1}. ${s}`);
    case "fill": return [`text: ${q.payload.text}`, `accept: ${q.payload.accept.join("; ")}`, ...line("hint", q.payload.hint)];
    case "command": { const { why } = q.payload; const extra = [...q.payload.tokens]; for (const t of q.payload.answer) extra.splice(extra.indexOf(t), 1); return [`parts: ${q.payload.answer.join(" ~ ")}`, ...(q.payload.alternatives ?? []).map(a => `or: ${a.join(" ~ ")}`), ...line("order", q.payload.order), ...line("extra", extra.map(x => (why?.[x] ? x + REASON + why[x] : x)).join(" ~ "))]; }
  } };
  return [`## ${q.slug.endsWith(tail) ? q.slug.slice(0, -2) : q.slug} | ${q.kind} | ${at.join(" ")}`, `title: ${q.title}`, `ask: ${p.prompt}`, ...line("topic", p.misconception_tag), ...own(), `why: ${p.explanation}`, ...line("refs", p.refs?.join("; ")), ...line("level", p.level && LEVELS[p.level - 1]), ...line("src", p.src?.join("; "))].join("\n");
}
