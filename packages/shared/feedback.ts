import type { Library } from "./compose";
import { lessonAt } from "./compose";
import { fits, isCorrect, type Answer } from "./grade";
import { midSentence, midTerm } from "./text";
import { sourceLabel, type Entry, type Lesson } from "./study";
import type { ScenarioRow } from "./types";

/** What the learner reads after an answer, beyond the marks on the question itself: why each other choice fails, and what to refresh. */
export type Reason = { label: string; text: string };

/** Options and log lines carry their reasons in place, so this covers the formats that cannot. */
export function whyOthers(lib: Library, q: ScenarioRow, a: Answer): Reason[] {
  const terms = (q.payload.entries ?? []).flatMap(id => lib.entries.find(e => e.id === id) ?? []); const tagged = lib.entries.find(e => e.id === q.payload.misconception_tag);
  switch (q.kind) {
    case "command": return Object.entries(q.payload.why ?? {}).map(([label, text]) => ({ label, text }));
    case "truth": { const e = terms[0] ?? tagged; const wrong = q.payload.answer ? "Myth" : "Reality"; if (!e) return [{ label: wrong, text: q.payload.explanation }];
      return [{ label: wrong, text: q.payload.answer && !q.payload.scene ? `The claim holds. The usual mix-up is another one: ${e.myth}` : q.payload.answer ? `The example matches the meaning of ${midTerm(e.term)}. The usual mix-up is another one: ${e.myth}` : q.payload.scene ? `The example shows ${midTerm(e.term)}, which means: ${e.is}` : `The claim is a common mix-up. ${e.term} means: ${e.is}` }]; }
    case "sequence": { const at = a.findIndex((x, i) => x !== i); if (at < 0) return []; const { steps } = q.payload; return [{ label: `Step ${at + 1}`, text: `You put "${steps[a[at] as number]}" here, but "${steps[at]}" comes before it. That one move puts the later steps out of place.` }]; }
    case "match": return a.flatMap((x, i) => (x === i || !q.payload.pairs[x as number] || q.payload.pairs[x as number][1] === q.payload.pairs[i][1] ? [] : [{ label: q.payload.pairs[x as number][1], text: q.payload.pairs[x as number][0] }]));
    case "fill": { const typed = String(a[0] ?? ""); if (isCorrect(q, a) || !typed.trim()) return []; const other = lib.entries.find(e => fits(typed, [e.term])); return [other ? { label: other.term, text: `That is something else: ${midSentence(other.is)}` } : { label: typed.slice(0, 40), text: q.payload.hint ? `It does not fit. ${q.payload.hint}.` : "It does not fit the blank." }]; }
    default: return [];
  }
}

/** The topic a question trains, the term or lesson behind it, and where that comes from. */
export type Topic = { name: string; term?: Entry; lesson?: Lesson; sources: string[] };
export function topicOf(lib: Library, q: ScenarioRow): Topic {
  const tag = q.payload.misconception_tag; const term = lib.entries.find(e => e.id === tag); const lesson = lessonAt(lib, q.payload.at?.[0] ?? (term ? term.at.find(a => lib.questions.some(x => x.cert_code === q.cert_code && x.payload.at?.includes(a))) ?? term.at[0] : tag));
  return { name: term?.term ?? lesson?.title ?? tag.replaceAll("-", " "), term, lesson, sources: (q.payload.src ?? term?.src ?? lesson?.src ?? []).map(sourceLabel) };
}
