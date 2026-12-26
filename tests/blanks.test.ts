import { expect, test } from "vitest";
import { blanks, spoken } from "../packages/shared/clue";
import { make } from "../packages/shared/compose";
import { isCorrect, nearly, slips, wording } from "../packages/shared/grade";
import { keepWaiting } from "../packages/shared/app/authForm";
import type { ScenarioRow } from "../packages/shared/types";
import { CERTS, libs } from "./lib";

const text = (a: string, seed: string, typed = "", more = false) => blanks(a, seed, typed, more).map(w => w.map(c => c.ch).join("")).join(" ");
const seeds = Array.from({ length: 200 }, (_, i) => `s${i}`);
test("blanks show the shape of the answer, and some questions start with a few letters", () => {
  const some = seeds.map(s => text("Phishing", s)); expect(some.every(t => t.length === 8 && [...t].every((c, i) => c === "_" || c === "Phishing"[i]))).toBe(true);
  const helped = some.filter(t => /[a-z]/i.test(t)).length; expect(helped).toBeGreaterThan(100); expect(helped).toBeLessThan(160); expect(some.every(t => t.replace(/_/g, "").length <= 3)).toBe(true); expect(new Set(some).size).toBeGreaterThan(20);
  expect(text("Phishing", "a")).toBe(text("Phishing", "a")); expect(text("Zero-day attack", "s1")).toMatch(/^\S{4}-\S{3} \S{6}$/); expect(spoken(blanks("RPO", "a"))).toBe("blank: blank blank blank");
});
test("a hint adds letters and never takes one back", () => { for (const s of seeds.slice(0, 40)) { const a = text("Phishing", s), b = text("Phishing", s, "", true); expect(b[0]).toBe("P"); expect(b).toMatch(/_/); [...a].forEach((c, i) => { if (c !== "_") expect(b[i]).toBe(c); }); } });
test("typing fills the blanks, numbers never give a digit away, and other accepted forms still show", () => {
  expect(text("Zero-day", "a", "ze")).toMatch(/^ze..-...$/); expect(seeds.every(s => text("1566", s, "", true) === "____")).toBe(true); expect(text("RPO", "a", "Recovery point")).toBe("Recovery point"); expect(blanks("?", "a")).toEqual([]);
});
const f = (typed: string, accept: string[], not?: string[]) => isCorrect({ kind: "fill", payload: { accept, not } } as ScenarioRow, [typed]);
test("small spelling slips count, other terms and short tokens do not", () => {
  expect(slips("abcd", "abdc")).toBe(1); expect(f("Phising", ["Phishing"])).toBe(true); expect(f("authentcation", ["Authentication"])).toBe(true); expect(f("integirty", ["Integrity"])).toBe(true); expect(f("availabilty", ["Availability"])).toBe(true);
  expect(f("vishing", ["Phishing"])).toBe(false); expect(f("RTO", ["RPO"])).toBe(false); expect(f("4625", ["4624"])).toBe(false); expect(f("exemption", ["Exception"], ["Exemption"])).toBe(false); expect(f("assymetric", ["Symmetric"])).toBe(false); expect(f("", ["Phishing"])).toBe(false);
  expect(wording("phising", ["Phishing"])).toBe("Phishing"); expect(wording("PHISHING", ["Phishing"])).toBeNull();
});
test("no term of an exam is ever taken for another one of the same exam", () => {
  for (const c of CERTS) for (const e of libs[c].entries) { const q = make.fill(libs[c], c, e); if (q?.kind !== "fill") continue; expect(isCorrect(q, [e.term]), e.term).toBe(true); for (const x of libs[c].entries) if (x.id !== e.id) expect(nearly(x.term, q.payload.accept, q.payload.not), `${x.term} for ${e.term}`).toBe(false); }
});
test("a waiting sign-up tries again only while that can help", () => { for (const m of ["Email not confirmed", "Network request failed", "Request rate limit reached"]) expect(keepWaiting(m)).toBe(true); expect(keepWaiting("Invalid login credentials")).toBe(false); });
