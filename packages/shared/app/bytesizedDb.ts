import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { platform } from "@bytesized/platform";
import { envOk } from "./env";
import { backoffMs, classify, notReady, outboxKey, type OutboxItem } from "../outbox";
import { mergeTracks, readTrack, type Track } from "../campaign";
import { pickDraft, readDraft, type Draft } from "../draft";
import type { Miscon, Progress } from "../srs";
import { DAY_KEY, dayOf } from "../streak";
import { sb } from "./supabase";
import type { AttemptEvent, Note, ScenarioRow } from "../types";

export type SyncState = { status: "idle" | "syncing" | "offline" | "error"; error?: string; pending: number; failed: number; held?: number; lastSync?: string; signedOut?: boolean; stage?: "content" | "upload" | "download" };
export type TrackRow = { cert_code: string; data: Track; updated_at: string };
export type Pack = { slug: string; title: string; kind: "outline" | "lessons" | "almanac"; payload: { text: string; replace?: boolean }; reviewed_by: string | null };
type Checkpoint = { scenario_id: string; state: unknown; updated_at: string };
interface DB extends DBSchema {
  scenarios: { key: string; value: ScenarioRow };
  progress: { key: string; value: Progress };
  misc: { key: string; value: Miscon & { k: string } };
  checkpoints: { key: string; value: Checkpoint };
  outbox: { key: number; value: OutboxItem };
  meta: { key: string; value: any };
  events: { key: string; value: AttemptEvent };
  notes: { key: string; value: Note };
  tracks: { key: string; value: TrackRow };
  drafts: { key: string; value: Draft };
  days: { key: string; value: { day: string } };
}

const db: Promise<IDBPDatabase<DB>> = openDB<DB>("bytesized", 5, {
  upgrade(d, old) {
    if (old < 1) {
      d.createObjectStore("scenarios", { keyPath: "id" }); d.createObjectStore("progress", { keyPath: "scenario_id" });
      d.createObjectStore("misc", { keyPath: "k" }); d.createObjectStore("checkpoints", { keyPath: "scenario_id" });
      d.createObjectStore("outbox", { autoIncrement: true }); d.createObjectStore("meta");
    }
    if (old < 2) { d.createObjectStore("events", { keyPath: "id" }); d.createObjectStore("notes", { keyPath: "cert_code" }); }
    if (old < 3) d.createObjectStore("tracks", { keyPath: "cert_code" });
    if (old < 4) d.createObjectStore("drafts", { keyPath: "key" });
    if (old < 5) d.createObjectStore("days", { keyPath: "day" });
  },
  blocking(_c, _b, e) { (e.target as IDBDatabase).close(); }, // let a newer tab upgrade
});
db.catch(() => {}); // storage can be blocked in private mode; callers handle their own rejections
export const closeDb = async () => (await db).close();

const online = () => platform.online();
/** The status with nothing in progress. Opening the app offline must say so straight away, not after the first failed sync. */
const resting = () => (online() ? "idle" : "offline");
let state: SyncState = { status: resting(), pending: 0, failed: 0 };
const subs = new Set<(s: SyncState) => void>();
const set = (p: Partial<SyncState>) => { state = { ...state, ...p }; subs.forEach(f => f(state)); };
export const onSync = (f: (s: SyncState) => void) => { subs.add(f); f(state); return () => { subs.delete(f); }; };
/** Runs f after every sync that finished, so an open page can show what just arrived. */
export const onSynced = (f: () => void) => { let seen = state.lastSync; return onSync(s => { if (s.lastSync !== seen) { seen = s.lastSync; f(); } }); };
export const syncState = () => state;
/** "all" keeps this device from talking to the account at all, and "up" only from sending. Everything waits in the outbox meanwhile. */
let hold = (): "all" | "up" | null => null; export const holdUploads = (f: typeof hold) => { hold = f; };
const message = (e: unknown) => (e as { message?: string })?.message ?? String(e);
const fail = (e: unknown) => set({ status: online() ? "error" : "offline", error: message(e) });
const now = () => new Date().toISOString();
/** Bundled and generated questions have no row on the server, so nothing about them is uploaded by id. */
const isSeed = (id: unknown) => /^(seed|gen)-/.test(String(id ?? ""));
const sessionUid = async () => { try { return (await sb.auth.getSession()).data.session?.user.id ?? null; } catch { return null; } };

// ---------- account ownership ----------
const USER_STORES = ["progress", "misc", "checkpoints", "outbox", "events", "notes", "tracks", "drafts", "days"] as const;
/** Wipes per-user local data, including unsynced changes. The downloaded scenario pack is kept. */
export async function clearUserData() {
  const d = await db; const tx = d.transaction(USER_STORES, "readwrite");
  await Promise.all([...USER_STORES.map(s => tx.objectStore(s).clear()), tx.done]); await d.delete("meta", "squad"); await d.delete("meta", "days");
  set({ pending: 0, failed: 0, held: 0, signedOut: false, error: undefined, status: resting() }); wiped.forEach(f => f());
}
const wiped = new Set<() => void>();
export const onWipe = (f: () => void) => { wiped.add(f); };
let owning: Promise<unknown> = Promise.resolve();
/** Runs before any upload or download, so one learner's data can never be sent under another account. */
function ensureOwner(uid: string) {
  const run = owning.then(async () => {
    const d = await db;
    let prev: string | undefined = await d.get("meta", "uid");
    if (!prev) try { prev = platform.store.getItem("bs:uid") ?? undefined; } catch { /* storage blocked */ }
    if (prev && prev !== uid) await clearUserData();
    if (prev !== uid) await d.put("meta", uid, "uid");
    try { platform.store.removeItem("bs:uid"); } catch { /* storage blocked */ }
  });
  owning = run.catch(() => {});
  return run;
}

// ---------- outbox ----------
let timer: ReturnType<typeof setTimeout> | undefined;
const schedule = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => { void flush(); }, ms); };

async function counts() {
  const all = await (await db).getAll("outbox"); const failed = all.filter(i => i.dead).length; const held = all.filter(i => i.held && !i.dead).length;
  return { pending: all.length - failed - held, failed, held };
}
async function queue(table: string, row: Record<string, unknown>, onConflict: string, op: OutboxItem["op"] = "upsert") {
  if (isSeed(row.scenario_id)) return; // re-keyed and queued by adoptSeedProgress once the real scenario is known
  const key = outboxKey(table, row, onConflict);
  const tx = (await db).transaction("outbox", "readwrite");
  for (let c = await tx.store.openCursor(); c; c = await c.continue()) {
    if ((c.value.key ?? outboxKey(c.value.table, c.value.row, c.value.onConflict)) === key) await c.delete();
  }
  await tx.store.add({ table, op, row, onConflict, key, tries: 0, next: 0 }); await tx.done;
  set(await counts()); schedule(800);
}

/** Rows that never change once stored: a finished session and a day practiced. */
const ADD_ONLY = new Set(["practice_sessions", "practice_days"]);
async function send(it: OutboxItem): Promise<{ code?: string; status?: number; message: string } | null> {
  if (it.table === "user_tracks") { // join with the server's copy first, so a guest's fresh start can never overwrite an account's campaign
    const cert = it.row.cert_code as string; const { data, error, status } = await sb.from("user_tracks").select("data").eq("cert_code", cert).maybeSingle();
    if (error) return { code: error.code, status, message: error.message };
    if (data) { const joined = mergeTracks(readTrack(it.row.data), readTrack(data.data)); it = { ...it, row: { ...it.row, data: joined, updated_at: now() } }; await joinTrack(cert, joined); }
  }
  const q = it.op === "delete"
    ? it.onConflict.split(",").filter(c => c !== "user_id").reduce((b, c) => b.eq(c, it.row[c] as string), sb.from(it.table).delete())
    : sb.from(it.table).upsert(it.row, { onConflict: it.onConflict, ignoreDuplicates: ADD_ONLY.has(it.table) });
  const { error, status } = await q;
  return error ? { code: error.code, status, message: `${it.table}: ${error.message}` } : null;
}

async function drain(force: boolean) {
  const d = await db; let c = await counts();
  if (!c.pending && !c.held) return set({ ...c, status: resting(), signedOut: false, error: undefined });
  if (!envOk) return set(c);
  if (!online()) return set({ ...c, status: "offline" });
  if (hold()) return set({ ...c, status: resting(), error: undefined });
  const uid = await sessionUid();
  if (!uid) return set({ ...c, status: resting(), signedOut: true });
  await ensureOwner(uid);
  set({ status: "syncing", signedOut: false, error: undefined });
  let problem: string | undefined;
  for (const k of await d.getAllKeys("outbox")) {
    const it = await d.get("outbox", k);
    if (!it || it.dead || (!force && (it.next ?? 0) > Date.now())) continue;
    const err = await send(it).catch(e => ({ message: message(e) } as { code?: string; status?: number; message: string }));
    if (!err) { await d.delete("outbox", k); continue; }
    const held = notReady(it.table, err); const tries = (it.tries ?? 0) + 1;
    if (held) { if (await d.get("outbox", k)) await d.put("outbox", { ...it, tries, held, next: Date.now() + backoffMs(9) }, k); continue; }
    problem = err.message; const kind = classify(err);
    if (await d.get("outbox", k)) await d.put("outbox", { ...it, tries, next: Date.now() + backoffMs(tries), held: false, dead: kind === "permanent", error: err.message }, k);
    if (kind === "network") break;
  }
  c = await counts();
  const waiting = (await d.getAll("outbox")).filter(i => !i.dead);
  if (waiting.length) schedule(Math.max(800, Math.min(...waiting.map(i => i.next ?? 0)) - Date.now()));
  set({ ...c, status: problem ? (online() ? "error" : "offline") : resting(), error: problem, ...(problem ? {} : { lastSync: now() }) });
}

let running: Promise<void> | null = null;
/** Uploads queued changes. One run at a time per tab, and one tab at a time where Web Locks exist. */
export function flush(force = false): Promise<void> {
  if (running) return running;
  const run = async () => { try { await platform.exclusive("bs-flush", () => drain(force)); } catch (e) { fail(e); } };
  running = run().finally(() => { running = null; });
  return running;
}
/** Drops changes the server will never accept. */
export async function discardFailed() {
  const tx = (await db).transaction("outbox", "readwrite");
  for (let c = await tx.store.openCursor(); c; c = await c.continue()) if (c.value.dead) await c.delete();
  await tx.done; set({ ...(await counts()), error: undefined, status: resting() });
}

// ---------- download ----------
export async function syncContent(force = false) {
  if (!envOk || !online() || !(await sessionUid())) return; // the server answers signed-in learners only
  try {
    const d = await db;
    const { data: m, error: e1 } = await sb.from("content_meta").select("content_version").single(); if (e1) throw e1;
    if (force || (await d.get("meta", "cv")) !== m.content_version) {
      const { data, error } = await sb.from("scenarios").select("*").eq("status", "published"); if (error) throw error;
      const { data: gone } = await sb.rpc("withdrawn_slugs");
      const tx = d.transaction(["scenarios", "meta"], "readwrite"); const store = tx.objectStore("scenarios");
      await store.clear(); await Promise.all((data as ScenarioRow[]).map(r => store.put(r)));
      if (Array.isArray(gone)) await tx.objectStore("meta").put(gone, "withdrawn");
      await tx.objectStore("meta").put(m.content_version, "cv"); await tx.done;
      const packs = await sb.from("study_packs").select("slug,title,kind,payload,reviewed_by").eq("status", "published").order("updated_at"); // missing on an older server, where the bundled material simply stays
      if (packs.data) await d.put("meta", packs.data, "packs");
    }
    await adoptSeedProgress();
  } catch (e) { fail(e); }
}
/** Practice on a bundled incident is saved under a local id. Once the server copy is known, move it there so it can sync. */
async function adoptSeedProgress() {
  const d = await db; const bySlug = new Map((await d.getAll("scenarios")).map(s => [`seed-${s.slug}`, s.id]));
  for (const p of await d.getAll("progress")) {
    const id = bySlug.get(p.scenario_id); if (!id) continue;
    const there = await d.get("progress", id);
    if (!there || there.attempts < p.attempts) await saveProgress({ ...p, scenario_id: id });
    await d.delete("progress", p.scenario_id);
  }
  for (const c of await d.getAll("checkpoints")) {
    const id = bySlug.get(c.scenario_id); if (!id) continue;
    if (!(await d.get("checkpoints", id))) await saveCheckpoint(id, c.state);
    await d.delete("checkpoints", c.scenario_id);
  }
}

const newer = (remote?: string | null, local?: string | null) => !local || new Date(remote ?? 0) >= new Date(local);
export async function pullUserData() {
  if (!envOk || !online() || hold() === "all") return;
  const uid = await sessionUid(); if (!uid) return;
  try {
    await ensureOwner(uid); const d = await db;
    const [p, m, c, n] = await Promise.all([
      sb.from("user_progress").select("*"), sb.from("user_misconceptions").select("*"),
      sb.from("user_checkpoints").select("*"), sb.from("user_notes").select("cert_code,body,updated_at")]);
    for (const r of [p, m, c, n]) if (r.error) throw r.error;
    // Anything still queued here is newer than the server's copy, so leave it alone.
    const queued = new Set((await d.getAll("outbox")).map(i => i.key));
    for (const r of p.data!) if (!queued.has(`user_progress|${r.scenario_id}`) && newer(r.updated_at, (await d.get("progress", r.scenario_id))?.updated_at)) await d.put("progress", r);
    for (const r of m.data!) {
      const k = `${r.cert_code}:${r.misconception_tag}`;
      if (!queued.has(`user_misconceptions|${r.cert_code}|${r.misconception_tag}`) && newer(r.updated_at, (await d.get("misc", k))?.updated_at)) await d.put("misc", { ...r, k });
    }
    for (const r of n.data!) if (!queued.has(`user_notes|${r.cert_code}`) && newer(r.updated_at, (await d.get("notes", r.cert_code))?.updated_at)) await d.put("notes", r);
    const remote = new Set(c.data!.map(r => r.scenario_id as string));
    for (const r of c.data!) if (!queued.has(`user_checkpoints|${r.scenario_id}`) && newer(r.updated_at, (await d.get("checkpoints", r.scenario_id))?.updated_at)) await d.put("checkpoints", r);
    // A checkpoint the server no longer has was finished on another device.
    for (const l of await d.getAll("checkpoints")) if (!isSeed(l.scenario_id) && !remote.has(l.scenario_id) && !queued.has(`user_checkpoints|${l.scenario_id}`)) await d.delete("checkpoints", l.scenario_id);
    const t = await sb.from("user_tracks").select("cert_code,data"); if (t.error && !notReady("user_tracks", t.error)) throw t.error;
    for (const r of t.data ?? []) if (!queued.has(`user_tracks|${r.cert_code}`)) await joinTrack(r.cert_code, readTrack(r.data));
    const w = await sb.from("session_drafts").select("key,data"); if (w.error && !notReady("session_drafts", w.error)) throw w.error;
    for (const r of w.data ?? []) { const theirs = readDraft(r.data); if (!theirs || theirs.key !== r.key) continue; const mine = await d.get("drafts", r.key); const best = pickDraft(mine, theirs); if (best && best !== mine) await d.put("drafts", best); }
    if (w.data?.length) arrived.forEach(f => f());
    const z = await sb.from("practice_days").select("day"); if (z.error && !notReady("practice_days", z.error)) throw z.error;
    for (const r of z.data ?? []) if (DAY_KEY.test(r.day)) await d.put("days", { day: r.day }); // days are only ever added, so both sides simply join
    set({ lastSync: now() });
  } catch (e) { fail(e); }
}
/** Folds another copy into this device's copy. */
async function joinTrack(cert_code: string, other: Track) {
  const tx = (await db).transaction("tracks", "readwrite"); const mine = await tx.store.get(cert_code);
  await tx.store.put({ cert_code, data: mine ? mergeTracks(readTrack(mine.data), other) : other, updated_at: now() }); await tx.done;
}

let last = 0; let syncing: Promise<void> | null = null;
/** Upload first, then download, so local work is never overwritten by an older server copy. */
export function syncAll(force = false): Promise<void> {
  if (hold() === "all") return flush();
  if (syncing) return syncing;
  if (!force && Date.now() - last < 60_000) return Promise.resolve();
  last = Date.now();
  syncing = (async () => { set({ stage: "content" }); await syncContent(force); set({ stage: "upload" }); await flush(force); set({ stage: "download" }); await pullUserData(); })().finally(() => { syncing = null; set({ stage: undefined }); });
  return syncing;
}
platform.onOnline(() => { void syncAll(true); });
platform.onOffline(() => set({ status: "offline" }));

// ---------- local reads and writes ----------
const clean = (r: object) => { const { id: _i, user_id: _u, k: _k, ...x } = r as Record<string, unknown>; return x; };
export const getScenarios = async () => (await db).getAll("scenarios");
export const getWithdrawn = async (): Promise<string[]> => (await (await db).get("meta", "withdrawn")) ?? [];
export const getProgress = async () => (await db).getAll("progress");
export const getProgressFor = async (id: string) => (await db).get("progress", id);
export const getMisc = async (): Promise<Miscon[]> => (await db).getAll("misc");
export const getCheckpoint = async (id: string) => (await db).get("checkpoints", id);

export async function saveProgress(p: Progress) {
  const row = { ...p, updated_at: now() }; await (await db).put("progress", row);
  await queue("user_progress", clean(row), "user_id,scenario_id");
}
export async function saveMisc(m: Miscon) {
  const row = { ...m, updated_at: now() }; await (await db).put("misc", { ...row, k: `${m.cert_code}:${m.misconception_tag}` });
  await queue("user_misconceptions", clean(row), "user_id,cert_code,misconception_tag");
}
export async function saveCheckpoint(scenario_id: string, st: unknown) {
  const row = { scenario_id, state: st, updated_at: now() }; await (await db).put("checkpoints", row);
  await queue("user_checkpoints", row, "user_id,scenario_id");
}
export async function clearCheckpoint(scenario_id: string) {
  const d = await db; if (!(await d.get("checkpoints", scenario_id))) return;
  await d.delete("checkpoints", scenario_id);
  await queue("user_checkpoints", { scenario_id }, "user_id,scenario_id", "delete");
}
export const getNote = async (cert: string) => (await db).get("notes", cert);
export async function saveNote(cert_code: string, body: string) {
  const row = { cert_code, body: body.slice(0, 10_000), updated_at: now() }; await (await db).put("notes", row);
  await queue("user_notes", row, "user_id,cert_code");
}

export const getPacks = async (): Promise<Pack[]> => (await (await db).get("meta", "packs")) ?? [];
export const getTracks = async () => (await db).getAll("tracks");
export async function saveTrack(cert_code: string, data: Track) {
  const row = { cert_code, data, updated_at: now() }; await (await db).put("tracks", row);
  await queue("user_tracks", row, "user_id,cert_code");
}

// Unfinished activities. src/lib/drafts.ts decides what is written and when.
const arrived = new Set<() => void>();
/** Runs f when drafts from another device were stored here. */
export const onDraftRows = (f: () => void) => { arrived.add(f); };
export const getDraftRows = async (): Promise<unknown[]> => (await db).getAll("drafts");
export const putDraftRow = async (d: Draft) => { await (await db).put("drafts", d); };
export const deleteDraftRow = async (key: string) => { await (await db).delete("drafts", key); };
/** The newest snapshot replaces an older one that is still waiting, so a reconnect sends one row per activity. */
export const queueDraft = (d: Draft) => queue("session_drafts", { key: d.key, cert_code: d.cert, data: d, updated_at: d.at }, "user_id,key");

/** One line per finished session. It feeds quests and the learner's own XP. Guests' sessions wait here until they sign in. */
export type SessionRow = { cert_code: string; mode: string; level: number | null; right_count: number; total: number };
/** The id is the activity's own, so finishing it twice after a crash still counts once. */
export const saveSession = (id: string, s: SessionRow) => queue("practice_sessions", { id, ...s, finished_at: now() }, "id");
/** The last community data seen, for offline use. Removed with the rest of the learner's data. */
export const getSquad = async () => (await db).get("meta", "squad");
export const putSquad = async (v: unknown) => { await (await db).put("meta", v, "squad"); };

// ---------- telemetry ----------
/** Attempt data always stays on the device, and is uploaded only after the learner opts in. */
export const telemetryChoice = (): "on" | "off" | null => { try { const v = platform.store.getItem("bs:telemetry"); return v === "on" || v === "off" ? v : null; } catch { return null; } };
export const setTelemetry = (v: "on" | "off") => { try { platform.store.setItem("bs:telemetry", v); } catch { /* storage blocked */ } };
export async function saveEvent(e: AttemptEvent) {
  await getDays(); await (await db).put("events", e); await addDay(dayOf(e.finished_at));
  if (telemetryChoice() === "on") await queue("attempt_events", { ...e }, "id");
}
/** The days practiced, from this device and every other one. Answers given before days were kept are counted in once. */
export async function getDays(): Promise<string[]> {
  const d = await db; const have = new Set(await d.getAllKeys("days")); if (!(await d.get("meta", "days"))) { for (const e of await d.getAll("events")) await addDay(dayOf(e.finished_at), have); await d.put("meta", true, "days"); }
  return [...have].sort();
}
/** Stored here first, then queued. The same day twice, from this device or another, is still one day. */
async function addDay(day: string, have?: Set<string>) {
  const d = await db; if (!DAY_KEY.test(day) || (have ? have.has(day) : await d.get("days", day))) return; have?.add(day);
  await d.put("days", { day }); await queue("practice_days", { day }, "user_id,day");
}
export const getEvents = async () => (await db).getAll("events");
