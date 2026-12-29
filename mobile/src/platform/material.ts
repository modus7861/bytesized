import * as Crypto from "expo-crypto";
import { openDB } from "idb";
import { useSyncExternalStore } from "react";
import type { Material, Off } from "@bytesized/shared/app/platform";
import type { Base } from "@bytesized/shared/library";
import { baseFrom, clusterOf, contentProblems, cutLevel, packState, readManifest, type FileRef, type Manifest, type Pack, type PackState, type TrackPacks } from "@bytesized/shared/packs";
import type { Cert } from "@bytesized/shared/types";
import { CERTS } from "@bytesized/shared/vendor";
import bundled from "../../assets/manifest.json";
import { fetchText, NotThere } from "./device";
import { PACKS_URL, platform } from "./index";
import { shippedText } from "./shipped";

/**
 * The study material this phone holds. It lives in its own database, apart from the learner's progress, so clearing downloads can never touch an answer.
 * A whole exam is one file. A single level is a smaller file that stands on its own. `kept` marks what the learner asked for. The rest was saved while they were
 * online, is just as usable offline, and is what "Clear Temporary Copies" removes.
 */
export type Held = { key: string; cert: Cert; /** 0 is the whole exam. */ n: number; sha256: string; bytes: number; kept: boolean; at: string };
export type Job = { got: number; total: number; what: number[] };
type State = { ready: boolean; manifest: Manifest; held: Map<string, Held>; jobs: Partial<Record<Cert, Job>>; errors: Partial<Record<Cert, string>>; /** The site holds material this version of the app cannot read. */ outdated: boolean; /** The last look for newer material got no answer. What is here keeps working. */ unreached: boolean };
const first = readManifest(bundled); if (!first) throw new Error("The list of downloads that ships with the app is damaged");
let state: State = { ready: false, manifest: first, held: new Map(), jobs: {}, errors: {}, outdated: false, unreached: false };
const subs = new Set<() => void>(); const put = (p: Partial<State>) => { state = { ...state, ...p }; subs.forEach(f => f()); };
const watch = (f: () => void): Off => { subs.add(f); return () => { subs.delete(f); }; };
const changed = new Set<() => void>();

const packs = new Map<string, Pack>(); /** The outline each exam is drawn from. It only moves on once everything held for that exam has, so a map never points at material that is not here. */ let using: Partial<Record<Cert, TrackPacks>> = {};
let base: Base = baseFrom(first, []);
const rebuild = () => {
  const loaded = [...state.held.values()].filter(h => packs.has(h.key)).sort((a, b) => a.at.localeCompare(b.at) || Number(!a.n) - Number(!b.n)); const m = { ...state.manifest, tracks: state.manifest.tracks.map(t => using[t.cert] ?? t) };
  base = baseFrom(m, loaded.map(h => packs.get(h.key)!)); changed.forEach(f => f());
};
export const material: Material = { base: () => base, watch(f) { changed.add(f); return () => { changed.delete(f); }; }, count: () => CERTS.filter(c => heldBy(c).length).length };
let refuse = (_c: Cert, _asked: boolean) => false; /** Lets the account's switch say no to a download. */ export const guardDownloads = (f: typeof refuse) => { refuse = f; };

const db = openDB("bytesized-packs", 1, { upgrade(d) { d.createObjectStore("held", { keyPath: "key" }); d.createObjectStore("data"); d.createObjectStore("meta"); } });
db.catch(() => {});
const keyOf = (cert: Cert, n: number) => `${cert}:${n}`;
const latest = (cert: Cert) => state.manifest.tracks.find(t => t.cert === cert)!;
const fileOf = (cert: Cert, n: number): FileRef | undefined => (n ? latest(cert).activities.find(a => a.n === n) : latest(cert).library);
const heldBy = (cert: Cert) => [...state.held.values()].filter(h => h.cert === cert);
const staleFor = (h: Held) => fileOf(h.cert, h.n)?.sha256 !== h.sha256;
/** The whole exam holds everything a level file does, so a level file beside it only costs memory. */
const needed = (h: Held, all: Map<string, Held>) => !h.n || !all.has(keyOf(h.cert, 0));

/** Reads what is stored. The app waits behind the splash screen for this, so the first page never shows a gap that is not real. */
export async function loadPacks() {
  try {
    const d = await db; const [rows, saved, used] = await Promise.all([d.getAll("held") as Promise<Held[]>, d.get("meta", "manifest"), d.get("meta", "using")]); const manifest = readManifest(saved); using = used ?? {};
    const held = new Map(rows.map(h => [h.key, h])); for (const h of rows) if (needed(h, held)) { const p = await d.get("data", h.key) as Pack | undefined; if (p && !contentProblems(p).length) packs.set(h.key, p); else held.delete(h.key); }
    // An app update can bring a newer list than the one saved here, and the other way round. The site decides as soon as there is a connection.
    const shipped = platform.store.getItem("bs:manifest") !== first!.version; if (shipped) platform.store.setItem("bs:manifest", first!.version);
    state = { ...state, held, manifest: manifest && !shipped ? manifest : first! };
  } catch { /* nothing stored, or storage is blocked: the outlines that ship with the app still work */ }
  rebuild(); put({ ready: true });
}

/** Whether a file can be made from what came with the app: the exam is still the version that shipped. */
const shippedTrack = (cert: Cert) => first!.tracks.find(t => t.cert === cert)!;
const inApp = (cert: Cert, n: number) => { const f = fileOf(cert, n), own = shippedTrack(cert); return !!f && (n ? own.activities.find(a => a.n === n) : own.library)?.sha256 === f.sha256; };

/** Whether an exam can be had with no connection, because it is still the version inside this app. */
export const carried = (cert: Cert) => inApp(cert, 0);

let checked = 0; let checking: Promise<void> | null = null;
/** Asks the site for its current list, at most every ten minutes. This is how a new web version reaches the phone's material with no new app. */
export function checkForUpdates(force = false): Promise<void> {
  if (checking) return checking; if (!platform.online() || (!force && Date.now() - checked < 600_000)) return Promise.resolve();
  checking = (async () => {
    const raw = JSON.parse(await fetchText(`${PACKS_URL}manifest.json`)); const m = readManifest(raw); checked = Date.now();
    if (!m) return put({ outdated: true }); if (m.version !== state.manifest.version) { await (await db).put("meta", raw, "manifest").catch(() => {}); put({ manifest: m }); if (CERTS.some(c => !heldBy(c).length)) rebuild(); } if (state.outdated || state.unreached) put({ outdated: false, unreached: false });
  })().catch(e => { if (__DEV__) console.warn("[packs] no list from the site:", e); if (platform.online()) put({ unreached: true }); }).finally(() => { checking = null; });
  return checking;
}

const stops = new Map<Cert, AbortController>();
export const cancel = (cert: Cert) => stops.get(cert)?.abort();
const WORDS = { offline: "Connect to the internet to download this.", stopped: "The download stopped. Nothing was lost, so you can try again.", damaged: "The download arrived damaged, so it was not kept. Try again.", outdated: "This material needs a newer version of the app. Update ByteSized, then try again.", missing: "This is not on the ByteSized site yet. What you have keeps working, so try again later.", full: "There was not enough room to save this. Free some space, then try again." };

/** The exam that came with the app, or one level cut from it. It passes the same checks as a download. */
async function fromApp(f: FileRef, cert: Cert, n: number): Promise<Pack> { const text = await shippedText(cert); if (!n) return checkPack(text, f, cert, n); const cut = cutLevel(shippedTrack(cert), JSON.parse(text) as Pack, n); return checkPack(JSON.stringify(cut), f, cert, n); }
async function checkPack(text: string, f: FileRef, cert: Cert, n: number): Promise<Pack> {
  const sum = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text); if (sum !== f.sha256) throw new Error(WORDS.damaged); const p = JSON.parse(text) as Pack; if (p.cert !== cert || p.n !== n || contentProblems(p).length) throw new Error(WORDS.damaged); return p;
}
async function fetchPack(f: FileRef, cert: Cert, n: number, onBytes: (n: number) => void, signal: AbortSignal): Promise<Pack> {
  if (inApp(cert, n)) try { return await fromApp(f, cert, n); } catch (e) { if (__DEV__) console.warn("[packs] the copy in the app did not open:", e); if (!platform.online()) throw new Error(WORDS.offline); }
  return checkPack(await fetchText(PACKS_URL + f.file, onBytes, signal), f, cert, n);
}
/**
 * Saves levels, or a whole exam with [0]. Anything already here from an older version comes along, so an exam is never half old and half new.
 * Every file is checked before the first one is stored, and they are stored together or not at all.
 */
export async function download(cert: Cert, levels: number[], kept = true): Promise<boolean> {
  if (state.jobs[cert] || refuse(cert, kept)) return false; const wanted = [...levels, ...heldBy(cert).filter(staleFor).map(h => h.n)]; if (!platform.online() && !wanted.every(n => inApp(cert, n) || (state.held.has(keyOf(cert, n)) && !staleFor(state.held.get(keyOf(cert, n))!)))) { if (kept || !heldBy(cert).length) put({ errors: { ...state.errors, [cert]: WORDS.offline } }); return false; }
  const stop = new AbortController(); stops.set(cert, stop); const job = (j?: Job, error?: string) => { const jobs = { ...state.jobs }, errors = { ...state.errors }; if (j) jobs[cert] = j; else delete jobs[cert]; if (error) errors[cert] = error; else delete errors[cert]; put({ jobs, errors }); };
  job({ got: 0, total: 1, what: levels });
  const run = async (retry: boolean): Promise<void> => {
    const old = heldBy(cert).filter(staleFor); const want = [...new Set([...levels, ...old.map(h => h.n)])]; const files = want.flatMap(n => { const f = fileOf(cert, n); const h = state.held.get(keyOf(cert, n)); return f && h?.sha256 !== f.sha256 ? [{ n, f }] : []; });
    const total = Math.max(1, files.reduce((s, x) => s + x.f.bytes, 0)); const got = new Map<number, number>(); let shown = 0; const show = (n: number, bytes: number, max: number) => { got.set(n, Math.min(bytes, max)); const sum = [...got.values()].reduce((a, b) => a + b, 0); if (sum - shown > total / 50 || sum >= total) { shown = sum; job({ got: sum, total, what: levels }); } };
    const fresh: { n: number; f: FileRef; p: Pack }[] = []; const line = [...files];
    try { await Promise.all([1, 2, 3].map(async () => { for (let x = line.shift(); x; x = line.shift()) { const { n, f } = x; fresh.push({ n, f, p: await fetchPack(f, cert, n, b => show(n, b, f.bytes), stop.signal) }); show(n, f.bytes, f.bytes); } })); }
    catch (e) { line.length = 0; if (e instanceof NotThere && retry) { await checkForUpdates(true); if (state.outdated) throw new Error(WORDS.outdated); return run(false); } throw e instanceof NotThere ? new Error(WORDS.missing) : e; } // the site moved on while this list was open
    const at = new Date().toISOString(); const held = new Map(state.held); const wanted = new Set(levels);
    for (const { n, f } of fresh) { const key = keyOf(cert, n); held.set(key, { key, cert, n, sha256: f.sha256, bytes: f.bytes, kept: (kept && wanted.has(n)) || !!state.held.get(key)?.kept, at }); }
    if (kept) for (const n of levels) { const h = held.get(keyOf(cert, n)); if (h && !h.kept) held.set(h.key, { ...h, kept }); }
    const gone = old.filter(h => !fileOf(cert, h.n)); gone.forEach(h => held.delete(h.key)); const next = { ...using, [cert]: latest(cert) };
    const d = await db; const tx = d.transaction(["held", "data", "meta"], "readwrite");
    try { await Promise.all([...fresh.map(x => tx.objectStore("data").put(x.p, keyOf(cert, x.n))), ...[...held.values()].filter(h => h.cert === cert).map(h => tx.objectStore("held").put(h)), ...gone.flatMap(h => [tx.objectStore("held").delete(h.key), tx.objectStore("data").delete(h.key)]), tx.objectStore("meta").put(next, "using"), tx.done]); } catch { throw new Error(WORDS.full); }
    using = next; for (const x of fresh) packs.set(keyOf(cert, x.n), x.p); for (const h of gone) packs.delete(h.key); state = { ...state, held }; for (const h of heldBy(cert)) if (!needed(h, held)) packs.delete(h.key); rebuild();
  };
  try { await run(true); job(); return true; } catch (e) { const text = (e as Error)?.message; if (__DEV__) console.warn("[packs]", cert, levels, e); job(undefined, stop.signal.aborted || (!kept && heldBy(cert).length) ? undefined : Object.values(WORDS).includes(text) ? text : WORDS.stopped); return false; } finally { stops.delete(cert); }
}
export const update = (cert: Cert) => download(cert, []);
/** Opens the exam that came with the app, even when the site has a newer one, so there is always something to study. The newer one replaces it once it has arrived. */
async function openShipped(cert: Cert) {
  const own = shippedTrack(cert), f = own.library, key = keyOf(cert, 0); const p = await fromApp(f, cert, 0); const h: Held = { key, cert, n: 0, sha256: f.sha256, bytes: f.bytes, kept: false, at: new Date().toISOString() };
  if (heldBy(cert).length || state.jobs[cert]) return; packs.set(key, p); using = { ...using, [cert]: own }; const held = new Map(state.held); held.set(key, h); put({ held }); rebuild();
  try { const tx = (await db).transaction(["held", "data", "meta"], "readwrite"); await Promise.all([tx.objectStore("data").put(p, key), tx.objectStore("held").put(h), tx.objectStore("meta").put(using, "using"), tx.done]); } catch { /* no room to save it: it opens from the app again next time */ }
}
const bringing = new Map<Cert, Promise<void>>();
/** Keeps an exam at hand without being asked. The copy inside the app comes first and needs no connection. Then the site is asked for a newer one. It counts as a temporary copy. */
export function keepAtHand(cert: Cert): Promise<void> {
  const now = bringing.get(cert); if (now) return now; if (refuse(cert, false)) return Promise.resolve();
  const missing = () => { const h = state.held.get(keyOf(cert, 0)); return !h || (!h.kept && staleFor(h)); };
  const p = (async () => { if (!heldBy(cert).length) await openShipped(cert).catch(e => { if (__DEV__) console.warn("[packs] the exam in the app did not open:", e); }); if (!state.held.has(keyOf(cert, 0))) await download(cert, [0], false); void checkForUpdates().then(() => { if (missing() && state.held.has(keyOf(cert, 0))) return download(cert, [0], false); }); })().finally(() => { bringing.delete(cert); });
  bringing.set(cert, p); return p;
}

async function drop(gone: Held[]) {
  const held = new Map(state.held); for (const h of gone) held.delete(h.key); const d = await db; const tx = d.transaction(["held", "data"], "readwrite");
  await Promise.all([...gone.flatMap(h => [tx.objectStore("held").delete(h.key), tx.objectStore("data").delete(h.key)]), tx.done]); for (const h of gone) packs.delete(h.key);
  for (const h of held.values()) if (!packs.has(h.key) && needed(h, held)) { const p = await d.get("data", h.key) as Pack | undefined; if (p) packs.set(h.key, p); } // a level that was resting behind the whole exam
  state = { ...state, held }; for (const c of CERTS) if (!heldBy(c).length) delete using[c]; await d.put("meta", using, "using"); rebuild(); put({});
}
export const remove = (cert: Cert, levels: number[]) => drop(levels.flatMap(n => state.held.get(keyOf(cert, n)) ?? []));
/** Removes only what the learner did not ask to keep. Answers, progress and changes waiting to sync are in another database. */
export const clearTemporary = () => drop([...state.held.values()].filter(h => !h.kept));

/** Where one level stands. The whole exam covers every level in it. */
export function levelPackState(s: State, cert: Cert, n: number): PackState {
  const whole = s.held.get(keyOf(cert, 0)), own = s.held.get(keyOf(cert, n)); const t = s.manifest.tracks.find(x => x.cert === cert)!; const a = n ? t.activities.find(x => x.n === n) : t.library;
  if (whole) return packState(t.library, whole.sha256); return a ? packState(a, own?.sha256) : own ? "stale" : "none";
}
export const hasLevel = (s: State, cert: Cert, n: number) => levelPackState(s, cert, n) !== "none";
export const hasWhole = (s: State, cert: Cert) => s.held.has(keyOf(cert, 0));
export const hasUpdate = (s: State, cert: Cert) => [...s.held.values()].some(h => h.cert === cert && (h.n ? s.manifest.tracks.find(t => t.cert === cert)!.activities.find(a => a.n === h.n)?.sha256 : s.manifest.tracks.find(t => t.cert === cert)!.library.sha256) !== h.sha256);
export const stretch = (s: State, cert: Cert, n: number) => clusterOf(s.manifest.tracks.find(t => t.cert === cert)!, n);
export const useDownloads = () => useSyncExternalStore(watch, () => state, () => state);
/** One fact about downloads, so a page is drawn again only when that fact changes and not with every piece that arrives. */
export const useDownloadsWith = <T extends string | number | boolean | undefined>(pick: (s: State) => T): T => useSyncExternalStore(watch, () => pick(state), () => pick(state));
export const downloads = () => state;
export type Downloads = State;
/** Takes every exam out of memory while the account is held. The files stay where they are, and loadPacks brings them back. */
export function shelve() { if (!packs.size) return; packs.clear(); rebuild(); put({}); }
export const closePacks = async () => (await db).close();
