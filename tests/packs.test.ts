import { expect, test } from "vitest";
import { packFiles } from "../scripts/packs";
import { checkpointQuestions, levelQuestions, retentionQuestions, activityProblems } from "../packages/shared/compose";
import { buildStudy } from "../packages/shared/library";
import { baseFrom, clusterOf, contentProblems, packState, readManifest, sizeOf, type Pack } from "../packages/shared/packs";
import { CERTS, TRACK_OF } from "../packages/shared/vendor";
import { campaigns, libs } from "./lib";

const { files, manifest } = packFiles("test"); const open = (f: string) => JSON.parse(files.get(f)!) as Pack;
test("the manifest covers every level of every exam, and every file it names exists at its size", () => {
  expect(readManifest(JSON.parse(files.get("manifest.json")!))).toEqual(manifest);
  for (const t of manifest.tracks) { expect(t.activities.map(a => [a.n, a.ref, a.checkpoint])).toEqual(campaigns[t.cert].levels.map(l => [l.n, l.ref, l.checkpoint])); for (const f of [t.library, ...t.activities]) expect(Buffer.byteLength(files.get(f.file)!)).toBe(f.bytes); }
  expect(files.size).toBe(1 + manifest.tracks.reduce((n, t) => n + 1 + t.activities.length, 0));
});
test("no pack holds a word of another exam", () => {
  for (const t of manifest.tracks) for (const f of [t.library, ...t.activities]) { const p = open(f.file); expect(contentProblems(p), f.file).toEqual([]); expect(f.file.startsWith(`${TRACK_OF[t.cert]}/`)).toBe(true); expect([...p.entries, ...p.lessons].every(x => x.vendor_track === t.vendor_track) && p.questions.every(q => q.cert_code === t.cert)).toBe(true); }
  const mixed = open(manifest.tracks[0].activities[0].file); mixed.entries.push(libs["PT+"].entries[0]); mixed.order.entries.push(0); expect(contentProblems(mixed)).toHaveLength(1);
});
test("with no download at all, the map is the same as on the web", () => {
  const s = buildStudy(baseFrom(manifest, []), [], [], []); for (const c of CERTS) { expect(s.campaigns[c]).toEqual(campaigns[c]); expect(s.libs[c].entries).toEqual([]); }
});
test("with the whole exam downloaded, a phone deals the same questions as the web", () => {
  const s = buildStudy(baseFrom(manifest, manifest.tracks.map(t => open(t.library.file))), [], [], []);
  for (const c of CERTS) { const k = campaigns[c]; expect(s.libs[c].entries).toEqual(libs[c].entries); expect(levelQuestions(s.libs[c], k.levels[6], "x")).toEqual(levelQuestions(libs[c], k.levels[6], "x")); expect(checkpointQuestions(s.libs[c], k, 10, "x")).toEqual(checkpointQuestions(libs[c], k, 10, "x")); }
});
test("one leg on its own carries its levels, its Checkpoint and a Retention Exam", () => {
  for (const t of manifest.tracks) { const leg = clusterOf(t, 3); expect(leg.map(a => a.n)).toEqual([1, 2, 3, 4, 5]); const { libs: own, campaigns: ks } = buildStudy(baseFrom(manifest, leg.map(a => open(a.file))), [], [], []);
    for (let i = 0; i < 10; i++) { expect(activityProblems(checkpointQuestions(own[t.cert], ks[t.cert], 5, `s${i}`))).toEqual([]); expect(activityProblems(retentionQuestions(own[t.cert], ks[t.cert], 5, `s${i}`))).toEqual([]); }
    for (const c of CERTS) if (c !== t.cert) expect(own[c].questions).toEqual([]); }
});
test("a damaged or newer manifest is refused, and an old checksum asks for an update", () => {
  expect(readManifest({ ...manifest, schema: 2 })).toBeNull(); expect(readManifest({ ...manifest, kinds: [...manifest.kinds, "hologram"] })).toBeNull(); const t = manifest.tracks[0]; expect(readManifest({ ...manifest, tracks: [{ ...t, library: { ...t.library, file: "../x.json" } }, ...manifest.tracks.slice(1)] })).toBeNull();
  expect(packState(t.library)).toBe("none"); expect(packState(t.library, t.library.sha256)).toBe("ready"); expect(packState(t.library, "0")).toBe("stale"); expect(sizeOf(t.activities)).toBeGreaterThan(t.library.bytes);
});
