import { keyOf, minutes, strength, type Strength, type Track } from "./campaign";
import type { Library } from "./compose";
import { ENTRY_KIND } from "./copy/tracks";
import { STRENGTH } from "./copy/words";
import type { Entry } from "./study";

/** Finding and sorting terms, for the Almanac and the two recall lists. */
const ORDER = ["Govern", "Identify", "Protect", "Detect", "Respond", "Recover", "Reconnaissance", "Initial Access", "Execution", "Persistence", "Privilege Escalation", "Defense Evasion", "Credential Access", "Discovery", "Lateral Movement", "Collection", "Command and Control", "Exfiltration", "Impact"];
export const PAGE = 40; export const FILTERS = [["all", "Everything"], ["protocol", "Ports and protocols"], ["attack", "Attack patterns"], ["control", "Controls"], ["concept", "Ideas"], ["process", "Processes"], ["tool", "Tools"], ["framework", "Frameworks"], ["parents", "Framework map"], ["pointers", "Exam pointers"]] as const;
/** `find` is what was typed, in small letters. The best match comes first. */
export function search(lib: Library, find: string, kind = "all"): Entry[] { const words = find.split(/[\s,/]+/).filter(w => w && w !== "port" && w !== "ports"); return lib.entries.filter(e => (kind === "all" || e.kind === kind)).map(e => { const name = e.term.toLowerCase(); const all = `${name} ${e.is} ${e.seen} ${e.truth} ${ENTRY_KIND[e.kind]} ${e.at.join(" ")}`.toLowerCase(); return { e, score: !find ? 1 : name === find ? 9 : name.startsWith(find) ? 6 : name.includes(find) ? 4 : words.length && words.every(w => all.includes(w)) ? 2 : 0 }; }).filter(x => x.score).sort((a, b) => b.score - a.score || a.e.term.localeCompare(b.e.term)).map(x => x.e); }
/** Terms under the framework and the part of it they belong to. */
export function frameworks(lib: Library, find = ""): [name: string, parts: [part: string, entries: Entry[]][]][] { const m = new Map<string, Map<string, Entry[]>>(); for (const e of [...lib.entries].sort((a, b) => a.term.localeCompare(b.term))) { if (!e.up || (find && !`${e.up} ${e.term}`.toLowerCase().includes(find))) continue; const [name, part] = e.up.split(": "); const g = m.get(name) ?? m.set(name, new Map()).get(name)!; g.set(part, [...(g.get(part) ?? []), e]); } return [...m].sort(([a], [b]) => a.localeCompare(b)).map(([name, parts]) => [name, [...parts].sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b) || b.localeCompare(a))]); }

// ---------- recall lists ----------
export type Show = "due" | "cleared" | "all" | Strength;
export const CHOICES: [Show, string][] = [["due", "Due"], ["cleared", "Up to my level"], ["shaky", STRENGTH.shaky.label], ["learning", STRENGTH.learning.label], ["strong", STRENGTH.strong.label], ["all", "All"]];
/** Whether a card belongs in a list. `reached` holds the terms up to the learner's level. */
export function inList(t: Track, e: Entry, show: Show, situations: boolean, reached: Set<string>, now = minutes()) { const r = t.recall[keyOf(e.id, situations ? "situation" : "definition")]; return show === "all" || (show === "due" ? !!r && r[1] <= now : show === "cleared" ? reached.has(e.id) : strength(r) === show); }
