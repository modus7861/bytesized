import "fake-indexeddb/auto";
import { beforeEach, expect, test, vi } from "vitest";
import { isGone, isRun, newRun, pickDraft, readDraft, runKey, stale, whereAt, type Cur, type RunDraft } from "../shared/draft";
import { levelQuestions } from "../shared/compose";
import { campaigns, libs } from "./lib";

const questions = levelQuestions(libs.CC, campaigns.CC.levels[0], "draft"); const run = (id = "r1", at = Date.parse("2026-12-26T08:00:00Z")) => newRun({ id, seed: "s", cert: "CC", mode: "level", n: 1, questions }, at);
const later = (d: RunDraft, p: Partial<RunDraft>, min = 1): RunDraft => ({ ...d, ...p, at: new Date(Date.parse(d.at) + min * 6e4).toISOString() }); const cur: Cur = { answer: [1], taps: 1, spent: 4200 };

test("a draft survives storage with its questions, answer, time and place", () => {
  const d = later(run(), { results: [{ ok: true, missed: [] }], cur }); const back = readDraft(JSON.parse(JSON.stringify(d))) as RunDraft; expect(back.questions).toEqual(d.questions); expect(back.cur).toMatchObject(cur); expect(whereAt(back)).toBe(2); expect(d.key).toBe("CC.level.1"); expect(runKey("CC", "recall", 9)).toBe("CC.recall.0");
});
test("a damaged draft, or one with another exam's question, is refused", () => {
  const d = run(); for (const bad of [null, {}, { ...d, v: 2 }, { ...d, key: "SEC+.level.1" }, { ...d, questions: [] }, { ...d, results: [{}] }, { ...d, at: "x" }]) expect(readDraft(bad)).toBeNull();
  const foreign = levelQuestions(libs["SEC+"], campaigns["SEC+"].levels[0], "x")[0]; expect(readDraft({ ...d, questions: [...questions.slice(1), foreign] })).toBeNull(); expect(readDraft({ ...d, questions: [{ ...questions[0], payload: { ...questions[0].payload, vendor_track: "security_plus" } }] })).toBeNull();
});
test("the copy that got further wins, and a finished activity stays finished", () => {
  const a = run(); const far = later(a, { results: [{ ok: true, missed: [] }] }); const newer = later(a, { cur }, 5); expect(pickDraft(far, newer)).toBe(far); expect(pickDraft(newer, far)).toBe(far); expect(pickDraft(null, a)).toBe(a);
  const gone = { v: 1 as const, key: a.key, cert: a.cert, gone: a.id, at: a.at }; expect(pickDraft(gone, far)).toBe(gone); const again = later(run("r2"), {}, 9); expect(pickDraft(gone, again)).toBe(again); expect(isGone(pickDraft(far, gone))).toBe(true);
});
test("drafts lapse after two weeks, except an exam that is owed", () => { const d = run(); const t = Date.parse(d.at) + 15 * 864e5; expect(stale(d, t)).toBe(true); expect(stale({ ...d, mode: "retention" }, t)).toBe(false); });

// ---------- the store itself, on a real (in-memory) IndexedDB ----------
const box = new Map<string, string>(); const heard: Record<string, (() => void)[]> = {}; const on = (n: string, f: () => void) => { (heard[n] ??= []).push(f); }; let capacitor: ((s: { isActive: boolean }) => void) | undefined;
vi.mock("../src/lib/supabase", () => ({ sb: { auth: { getSession: async () => ({ data: { session: null } }) } } }));
beforeEach(() => {
  vi.resetModules(); for (const k in heard) delete heard[k]; vi.stubGlobal("localStorage", { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => { box.set(k, v); }, removeItem: (k: string) => { box.delete(k); } });
  vi.stubGlobal("window", { addEventListener: on, Capacitor: { Plugins: { App: { addListener: (n: string, f: typeof capacitor) => { if (n === "appStateChange") capacitor = f; } } } } }); vi.stubGlobal("document", { addEventListener: on, visibilityState: "hidden" });
});
test("every interaction reaches storage at once, and leaving sends one snapshot to the outbox", async () => {
  const lib = await import("../src/lib/drafts"); const { getDraftRows, closeDb } = await import("../src/lib/bytesizedDb"); const { openDB } = await import("idb");
  const d = run(); for (let i = 1; i <= 5; i++) lib.saveRun({ ...d, cur: { ...cur, taps: i } }); expect(JSON.parse(box.get("bs:draft")!).cur.taps).toBe(5); // written before the tap handler returns
  let asked = 0; lib.onLeave(() => { asked++; }); for (const name of ["visibilitychange", "pagehide", "beforeunload", "freeze", "pause"]) { expect(heard[name]?.length, name).toBeGreaterThan(0); heard[name].forEach(f => f()); } capacitor!({ isActive: false }); expect(asked).toBe(6); await lib.flushDrafts();
  expect((await getDraftRows() as RunDraft[])[0].cur!.taps).toBe(5); await closeDb(); const db = await openDB("bytesized"); const out = (await db.getAll("outbox")).filter(i => i.table === "session_drafts"); expect(out).toHaveLength(1); expect(out[0]).toMatchObject({ onConflict: "user_id,key", key: "session_drafts|CC.level.1", row: { key: "CC.level.1", cert_code: "CC" } }); db.close();
});
test("after a sudden close, the last interaction comes back even if IndexedDB never got it", async () => {
  box.set("bs:draft", JSON.stringify(later(run("r9"), { results: [{ ok: false, missed: [] }], cur: { ...cur, taps: 7 } }, 60))); const lib = await import("../src/lib/drafts"); await lib.loadDrafts(); expect(lib.getRun("CC.level.1")!.cur!.taps).toBe(7);
  const d = lib.getRun("CC.level.1")!; lib.endRun(d); expect(lib.getRun("CC.level.1")).toBeNull(); await lib.flushDrafts(); vi.resetModules(); const again = await import("../src/lib/drafts"); await again.loadDrafts(); expect(again.getRun("CC.level.1")).toBeNull(); expect(isRun(again.getDraft("CC.level.1"))).toBe(false);
});
