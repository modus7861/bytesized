import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { packFiles } from "../../scripts/packs";
import { breakAfter, site } from "./stand-ins/device";
import { wipeDisk } from "./stand-ins/engine";
import { phone } from "./stand-ins/platform";
import { carry } from "./stand-ins/shipped";

/** The whole way of an offline lesson: download on Wi-Fi, lose the signal, study, get killed mid-question, come back, finish, reconnect. */
const { files, manifest } = packFiles("test"); const cc = manifest.tracks.find(t => t.cert === "CC")!;
const publish = (f = files) => { site.clear(); for (const [k, v] of f) site.set(k, v); };
/** Starts the app again on the same disk, the way a phone does after it was killed. */
const boot = async () => { vi.resetModules(); const m = await import("../src/platform/material"); await m.loadPacks(); return m; };
beforeEach(() => { wipeDisk(); (globalThis as any).disk?.clear(); breakAfter(Infinity); publish(); carry(false); phone.signal(true); });
afterEach(() => vi.restoreAllMocks());

describe("downloads", () => {
  it("draws every map before anything is downloaded, and holds no questions yet", async () => { const m = await boot(); const b = m.material.base(); expect(b.outlines.CC.domains.length).toBeGreaterThan(0); expect(b.questions).toEqual([]); expect(m.levelPackState(m.downloads(), "CC", 1)).toBe("none"); });
  it("saves five levels, survives a restart, and still knows only its own exam", async () => {
    let m = await boot(); expect(await m.download("CC", m.stretch(m.downloads(), "CC", 3).map(a => a.n))).toBe(true); expect([1, 5, 6].map(n => m.levelPackState(m.downloads(), "CC", n))).toEqual(["ready", "ready", "none"]);
    phone.signal(false); m = await boot(); expect(m.levelPackState(m.downloads(), "CC", 5)).toBe("ready"); const b = m.material.base(); expect(b.questions.length).toBeGreaterThan(8); expect(new Set(b.questions.map(q => q.cert_code))).toEqual(new Set(["CC"])); expect(b.entries.every(e => e.vendor_track === "isc2_cc")).toBe(true);
  });
  it("stores nothing when the connection drops halfway, or when a file was changed on the way", async () => {
    const m = await boot(); breakAfter(3); expect(await m.download("CC", [1, 2, 3, 4, 5])).toBe(false); expect(m.downloads().held.size).toBe(0); expect(m.downloads().errors.CC).toMatch(/Nothing was lost/); breakAfter(Infinity);
    site.set(cc.library.file, files.get(cc.library.file)!.replace("a", "b")); expect(await m.download("CC", [0])).toBe(false); expect(m.downloads().errors.CC).toMatch(/damaged/); expect(m.material.base().questions).toEqual([]);
  });
  it("clears temporary copies only, and a level hidden behind the whole exam comes back", async () => {
    const m = await boot(); await m.download("CC", [2]); await m.download("CC", [0], false); expect(m.levelPackState(m.downloads(), "CC", 40)).toBe("ready"); await m.clearTemporary(); expect(m.levelPackState(m.downloads(), "CC", 40)).toBe("none"); expect(m.levelPackState(m.downloads(), "CC", 2)).toBe("ready"); expect(m.material.base().questions.length).toBeGreaterThan(5); await m.remove("CC", [2]); expect(m.material.base().questions).toEqual([]);
  });
  it("says so when the site has a newer version, keeps the old one usable, and brings everything held along", async () => {
    const m = await boot(); await m.download("CC", [1, 2]); const next = structuredClone(manifest), t = next.tracks.find(x => x.cert === "CC")!; const { createHash } = await import("node:crypto"); const s = new Map(files);
    for (const a of t.activities) { const p = JSON.parse(files.get(a.file)!); p.questions[0].title = "A Newer Title"; const text = JSON.stringify(p); s.delete(a.file); Object.assign(a, { sha256: createHash("sha256").update(text).digest("hex"), bytes: text.length, file: a.file.replace(/\.[0-9a-f]+\.json$/, ".0000000000.json") }); s.set(a.file, text); } next.version = "newer"; s.set("manifest.json", JSON.stringify(next));
    publish(s);
    expect(await m.download("CC", [3])).toBe(true); /* the old address is gone, so the app looks up the new one by itself */ expect(m.hasUpdate(m.downloads(), "CC")).toBe(false); expect(m.levelPackState(m.downloads(), "CC", 1)).toBe("ready"); expect(m.material.base().questions.some(q => q.title === "A Newer Title")).toBe(true);
  });
  it("refuses a list written for a later app and keeps working", async () => { const m = await boot(); await m.download("CC", [1]); site.set("manifest.json", JSON.stringify({ ...manifest, version: "x", schema: 2 })); await m.checkForUpdates(true); expect(m.downloads().outdated).toBe(true); expect(m.levelPackState(m.downloads(), "CC", 1)).toBe("ready"); });
});

describe("what comes with the app", () => {
  const CODES = { CC: "isc2_cc", "SEC+": "security_plus", "CYSA+": "cysa_plus", "PT+": "pentest_plus" } as const; const certs = Object.keys(CODES) as (keyof typeof CODES)[];
  it("opens every exam on a phone that has never reached the site, each from its own track only", async () => {
    carry(true); site.clear(); phone.signal(false);
    for (const c of certs) { wipeDisk(); (globalThis as any).disk?.clear(); let m = await boot(); await m.keepAtHand(c); m = await boot(); expect(m.levelPackState(m.downloads(), c, 1)).toBe("ready"); const b = m.material.base(); expect(b.questions.length).toBeGreaterThan(30); expect(new Set(b.questions.map(q => q.cert_code))).toEqual(new Set([c])); expect(new Set([...b.entries, ...b.lessons].map(e => e.vendor_track))).toEqual(new Set([CODES[c]])); }
  });
  it("cuts single levels to the very file the site would serve, with no signal", async () => {
    carry(true); site.clear(); phone.signal(false); const m = await boot(); for (const c of certs) { const all = manifest.tracks.find(t => t.cert === c)!.activities.map(a => a.n); expect(await m.download(c, [all[0], all[4], all.at(-1)!]), c).toBe(true); expect(m.levelPackState(m.downloads(), c, all.at(-1)!)).toBe("ready"); }
  });
  it("starts from the app's copy when the site is newer, then moves on to the new one", async () => {
    carry(true); const { createHash } = await import("node:crypto"); const next = structuredClone(manifest), t = next.tracks.find(x => x.cert === "CC")!; const p = JSON.parse(files.get(t.library.file)!); p.questions[0].title = "A Newer Title"; const text = JSON.stringify(p); t.library = { file: "isc2_cc/library.0000000000.json", sha256: createHash("sha256").update(text).digest("hex"), bytes: text.length }; next.version = "newer"; const s = new Map(files); s.set("manifest.json", JSON.stringify(next));
    publish(s); let m = await boot(); await m.keepAtHand("CC"); await vi.waitFor(() => expect(m.downloads().jobs.CC).toBeUndefined()); await vi.waitFor(() => expect(m.downloads().manifest.version).toBe("newer")); await new Promise(r => setTimeout(r, 50)); expect(m.material.base().questions.length).toBeGreaterThan(30); expect(m.hasUpdate(m.downloads(), "CC")).toBe(true); // the new file is missing on the site, so the old one stays in use
    s.set(t.library.file, text); publish(s); await m.keepAtHand("CC"); await vi.waitFor(() => expect(m.material.base().questions.some(q => q.title === "A Newer Title")).toBe(true)); expect(m.hasUpdate(m.downloads(), "CC")).toBe(false);
  });
  it("says so when the site has no packs yet", async () => { site.clear(); const m = await boot(); expect(await m.download("CC", [1])).toBe(false); expect(m.downloads().errors.CC).toMatch(/not on the ByteSized site yet/); expect(m.downloads().unreached).toBe(true); });
});

describe("airplane mode", () => {
  it("runs a downloaded level with no signal, resumes after a sudden stop, and queues the result once", async () => {
    let m = await boot(); await m.download("CC", [1]); const store = async () => ({ study: await import("@bytesized/shared/app/study"), drafts: await import("@bytesized/shared/app/drafts"), db: await import("@bytesized/shared/app/bytesizedDb"), lib: await import("@bytesized/shared/library"), compose: await import("@bytesized/shared/compose"), draft: await import("@bytesized/shared/draft"), grade: await import("@bytesized/shared/grade"), campaign: await import("@bytesized/shared/campaign") });
    phone.signal(false); m = await boot(); let x = await store(); const s = x.lib.buildStudy(m.material.base(), [], [], []); const level = s.campaigns.CC.levels[0]; const questions = x.compose.levelQuestions(s.libs.CC, level, "seed"); expect(questions.length).toBeGreaterThanOrEqual(5);
    const run = { ...x.draft.newRun({ cert: "CC", mode: "level", n: 1, seed: "seed", ids: undefined, questions, id: "0b8a3f52-3a4f-4b8e-9d57-000000000001" }), results: [{ ok: true, missed: [] }, { ok: true, missed: [] }] }; x.drafts.saveRun(run as never, true); // and the app is killed right here
    await boot(); x = await store(); await x.study.reload(); const back = x.drafts.getRun(run.key)!; expect(back.results).toHaveLength(2); expect(back.questions.map(q => q.slug)).toEqual(questions.map(q => q.slug));
    x.study.change("CC", t => x.campaign.finishLevel(t, 1, 7, questions.length)); for (let i = 0; i < 2; i++) await x.db.saveSession(run.id, { cert_code: "CC", mode: "level", level: 1, right_count: 7, total: questions.length }); x.drafts.endRun(back); (await import("./stand-ins/platform")).phone.leave(); await x.drafts.flushDrafts();
    await boot(); x = await store(); await x.study.reload(); expect(x.study.trackOf("CC").cleared).toBe(1); expect(x.drafts.getRun(run.key)).toBeNull();
    let state: any; x.db.onSync(v => { state = v; })(); await x.db.flush(); x.db.onSync(v => { state = v; })(); expect(state.status).toBe("offline"); expect(state.pending).toBe(3); // the campaign, the session once, and the closed draft
    await m.clearTemporary(); await (await boot()).remove("CC", [1]); await x.study.reload(); expect(x.study.trackOf("CC").cleared).toBe(1); // removing downloads leaves progress alone
  });
});
