import { seeded, shuffle } from "./compose";

/** The blanks of a typed answer: one per letter or digit. Some questions start with a few letters already in place, chosen by chance, so the exact wording is easier to recall. */
export type Cell = { ch: string; as: "blank" | "given" | "typed" };
const OPEN = /[A-Za-z0-9]/;
/** The same seed gives the same letters, so nothing moves when a learner comes back. `more` is a learner asking for help: the first letter and about half of the rest. Numbers never show a digit, because working them out is the question. */
export function blanks(answer: string, seed: string, typed = "", more = false): Cell[][] {
  const chars = [...answer]; const letters = chars.flatMap((c, i) => (/[A-Za-z]/.test(c) ? [i] : [])); const slots = chars.filter(c => OPEN.test(c)).length; const r = seeded(`${seed}letters`);
  const few = letters.length > 3 && r() < 0.65 ? Math.max(1, Math.round(letters.length * 0.3)) : 0; const order = shuffle(letters, r); const given = new Set(order.slice(0, more ? Math.max(few, Math.floor(letters.length / 2)) : few)); if (more && letters.length) given.add(letters[0]);
  const keys = [...typed].filter(c => OPEN.test(c)); if (!slots || keys.length > slots) return typed ? [[{ ch: typed, as: "typed" }]] : []; // another accepted form, such as a full name for a short one
  let k = 0; const cells = chars.map((c, i): Cell => { if (!OPEN.test(c)) return { ch: c, as: "given" }; const t = keys[k++]; return t ? { ch: t, as: "typed" } : given.has(i) ? { ch: c, as: "given" } : { ch: "_", as: "blank" }; });
  const words: Cell[][] = [[]]; for (const c of cells) if (c.ch === " ") words.push([]); else words[words.length - 1].push(c); return words;
}
/** The same blanks for a screen reader. */
export const spoken = (words: Cell[][]) => words.length ? `blank: ${words.map(w => w.map(c => (c.as === "blank" ? "blank" : c.ch)).join(" ")).join(", next word, ")}` : "blank";
