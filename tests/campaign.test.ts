import { expect, test } from "vitest";
import { needed, PASS, passed, buildCampaign, dueIds, dueKeys, termStrength, fallback, finishLevel, finishRetention, health, isOpen, mergeTracks, newTrack, pause, readTrack, recallAfter, resume, type Track } from "../packages/shared/campaign";
import { LEVELS } from "../packages/shared/copy/tracks";
import { CERTS, campaigns, outline } from "./lib";
const T = Date.UTC(2026, 0, 1); const DAY = 864e5; const at = (cleared: number, extra: Partial<Track> = {}): Track => ({ ...newTrack(T), cleared, ...extra });

test("campaigns hold 60 to 100 levels, weighted by domain, with a checkpoint every fifth", () => {
  expect(CERTS.map(c => buildCampaign(outline(c)).total)).toEqual([60, 90, 60, 85]);
  for (const c of CERTS) { const p = outline(c); const k = buildCampaign(p); expect(k.levels.map(l => l.n)).toEqual(k.levels.map((_, i) => i + 1)); expect(k.levels.every(l => l.checkpoint === (l.n % 5 === 0))).toBe(true);
    const plain = k.levels.filter(l => !l.checkpoint); for (const d of p.domains) { for (const o of d.objectives) expect(plain.some(l => l.objective === o.id)).toBe(true); expect(Math.abs(plain.filter(l => l.domain === d.id).length / plain.length - d.weight / 100)).toBeLessThan(0.06); } }
});
test("levels open one at a time, and only the next checkpoint can skip ahead", () => {
  const t = at(1); expect([1, 2, 3, 5, 10].map(n => isOpen(t, n))).toEqual([true, true, false, true, false]);
  const up = finishLevel(t, 5, 11, 12, T); expect(up).toMatchObject({ cleared: 5, skipped: [2, 3, 4] }); expect(isOpen(up, 10)).toBe(true);
  expect(finishLevel(t, 5, 10, 12, T).cleared).toBe(1); expect(finishLevel(t, 10, 12, 12, T).cleared).toBe(1);
  expect(finishLevel(up, 3, 6, 6, T).skipped).toEqual([2, 4]);
});
test("an active path fades, then needs an exam", () => {
  const t = at(12); const on = (d: number) => health(t, T + d * DAY).state; expect([0, 4, 5, 9, 10, 90].map(on)).toEqual(["fresh", "fresh", "fading", "fading", "exam", "exam"]);
  expect(health(at(5), T + 90 * DAY).state).toBe("fresh");
});
test("pausing gives more time, and resuming late still owes the exam", () => {
  const p = pause(at(12), T); expect(health(p, T + 13 * DAY).state).toBe("fresh"); expect(health(p, T + 20 * DAY).state).toBe("fading");
  expect(health(resume(p, T + 20 * DAY), T + 21 * DAY).state).toBe("fresh"); const late = resume(p, T + 31 * DAY); expect(health(late, T + 31 * DAY).state).toBe("exam");
  expect(health(pause(at(12), T + 11 * DAY), T + 11 * DAY).state).toBe("exam"); // pausing cannot dodge an exam that is already owed
});
test("passing the exam keeps everything, failing goes back one checkpoint", () => {
  expect(finishRetention(at(13), 8, 10, T)).toMatchObject({ kept: true, track: { cleared: 13 } }); const f = finishRetention(at(13, { skipped: [2, 12] }), 7, 10, T);
  expect(f).toMatchObject({ kept: false, track: { cleared: 10, epoch: 1, skipped: [2] } }); expect(health(f.track, T).state).toBe("fresh"); expect(fallback(at(10))).toBe(5); expect(fallback(at(6))).toBe(5);
});
test("two devices join without losing work, and an old copy cannot undo a rollback", () => {
  const a = at(7, { best: { 1: 60 }, recall: { x: [2, 9, 5] } }); const b = { ...at(3), last: new Date(T + DAY).toISOString(), best: { 1: 90 }, recall: { x: [0, 4, 8] as [number, number, number] } };
  expect(mergeTracks(a, b)).toMatchObject({ cleared: 7, best: { 1: 90 }, recall: { x: [0, 4, 8] }, last: b.last }); expect(mergeTracks(at(20), at(10, { epoch: 1 }))).toMatchObject({ cleared: 10, epoch: 1 });
});
test("damaged copies are repaired and recall spaces out", () => {
  expect(readTrack({ cleared: "x", recall: { a: 1, b: [1, 2, 3] }, last: "?" }, T)).toMatchObject({ cleared: 0, recall: { b: [1, 2, 3] }, last: new Date(T).toISOString() }); expect(readTrack(null, T).cleared).toBe(0);
  let r = recallAfter(undefined, true, T); expect(r[1] - r[2]).toBe(1440); r = recallAfter(r, true, T); expect(r[1] - r[2]).toBe(3 * 1440); r = recallAfter(r, false, T); expect(r[0]).toBe(0);
  expect(dueIds(at(1, { recall: { a: r } }), T + DAY)).toEqual(["a"]);
});
test("a term is strong only when its definition and its situation both are", () => {
  const t = at(1, { recall: { a: [4, 0, 0], "s:a": [0, 0, 0], b: [4, 0, 0], c: [3, 9e9, 0], "s:c": [5, 9e9, 0] } }); expect(["a", "b", "c", "d"].map(x => termStrength(t, x))).toEqual(["shaky", "learning", "strong", "new"]);
  expect(dueKeys(t, T)).toEqual(["s:a", "a", "b"]); expect(dueIds(t, T)).toEqual(["a", "b"]);
});
test("levels and exams pass at 80%, Checkpoints at 85%, and nothing below the mark does", () => {
  expect(PASS).toEqual({ level: 80, checkpoint: 85, retention: 80 }); expect([needed("level", 8), needed("checkpoint", 12), needed("retention", 10)]).toEqual([7, 11, 8]);
  for (const mode of ["level", "checkpoint", "retention"] as const) for (let of = 5; of <= 12; of++) for (let r = 0; r <= of; r++) expect(passed(mode, r, of), `${mode} ${r}/${of}`).toBe(r / of >= PASS[mode] / 100);
  expect(finishLevel(at(3), 4, 6, 8, T).cleared).toBe(3); expect(finishLevel(at(3), 4, 7, 8, T).cleared).toBe(4);
  expect(finishLevel(at(9, { best: { 4: 63 } }), 4, 2, 8, T)).toMatchObject({ cleared: 9, best: { 4: 63 } }); // cleared under the older marks stays cleared
});

test("the console knows how many levels each path has", () => { for (const c of CERTS) expect(campaigns[c].total, c).toBe(LEVELS[c]); });
