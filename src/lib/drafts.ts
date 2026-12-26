import { useSyncExternalStore } from "react";
import { isRun, isView, pickDraft, readDraft, stale, type Draft, type RunDraft, type ViewDraft } from "../../shared/draft";
import type { Cert } from "../../shared/types";
import { deleteDraftRow, flush, getDraftRows, onDraftRows, onWipe, putDraftRow, queueDraft } from "./bytesizedDb";

/**
 * Unfinished activities. Every interaction is written twice: at once to local storage, which survives a sudden close,
 * and to IndexedDB, which holds every draft. A snapshot then goes to the outbox, so another device can pick it up.
 */
const LAST = "bs:draft", PLACE = "bs:place"; const UPLOAD = 4000;
let all = new Map<string, Draft>(); const subs = new Set<() => void>(); const tell = () => { all = new Map(all); subs.forEach(f => f()); };
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** The last activity and the last page place, written before the tap handler returns. */
const mirror = (d: Draft) => { try { localStorage.setItem(isView(d) ? PLACE : LAST, JSON.stringify(d)); } catch { /* storage full or blocked: IndexedDB still has it */ } };
const mirrored = () => [LAST, PLACE].map(k => { try { return readDraft(JSON.parse(localStorage.getItem(k) ?? "null")); } catch { return null; } });

let writing: Promise<unknown> = Promise.resolve(); const dirty = new Set<string>(); const unsent = new Set<string>(); let timer: ReturnType<typeof setTimeout> | undefined;
/** One write at a time. A burst of taps ends as one write of the newest state. */
function store() {
  if (!dirty.size) return writing; writing = writing.then(async () => { const keys = [...dirty]; dirty.clear(); for (const k of keys) { const d = all.get(k); if (d) await putDraftRow(d); else await deleteDraftRow(k); } }).catch(() => {}); return writing;
}
async function send() { clearTimeout(timer); timer = undefined; const keys = [...unsent]; unsent.clear(); for (const k of keys) { const d = all.get(k); if (d) await queueDraft(d).catch(() => { unsent.add(k); }); } }
function put(d: Draft, soon = false) {
  all.set(d.key, d); mirror(d); dirty.add(d.key); unsent.add(d.key); void store(); tell();
  if (soon) void send(); else timer ??= setTimeout(() => void send(), UPLOAD);
}
export const getDraft = (key: string) => all.get(key);
export const getRun = (key: string): RunDraft | null => { const d = all.get(key); return isRun(d) ? d : null; };
/** `soon` sends the snapshot right away, for moments that matter: an answer locked in or a question passed. */
export const saveRun = (d: RunDraft, soon = false) => put({ ...d, at: new Date().toISOString() }, soon);
/** The activity is finished or started over. A marker stays, so an older copy on another device does not bring it back. */
export const endRun = (d: RunDraft) => put({ v: 1, key: d.key, cert: d.cert, gone: d.id, at: new Date().toISOString() }, true);
export const saveView = (key: string, cert: Cert, view: ViewDraft["view"]) => put({ v: 1, key: `${cert}.${key}`, cert, view, at: new Date().toISOString() });
export const viewOf = <T extends object>(cert: Cert, key: string): Partial<T> => { const d = all.get(`${cert}.${key}`); return isView(d) && !stale(d) ? d.view as Partial<T> : {}; };
/** Unfinished activities of an exam, newest first. */
export const useRuns = (cert: Cert): RunDraft[] => { const m = useSyncExternalStore(watch, () => all); return [...m.values()].filter((d): d is RunDraft => isRun(d) && d.cert === cert).sort((a, b) => b.at.localeCompare(a.at)); };

/** Reads what is stored into memory. What is in memory or was written last always wins over an older or emptier copy. */
export async function loadDrafts() {
  await writing.catch(() => {}); const rows = await getDraftRows().catch(() => [] as unknown[]); const last = mirrored(); let changed = false;
  for (const raw of [...rows, ...last]) {
    const d = readDraft(raw); if (!d) continue; const best = pickDraft(all.get(d.key), d)!; if (best === all.get(d.key)) continue;
    if (stale(best)) { void deleteDraftRow(best.key).catch(() => {}); continue; } all.set(best.key, best); changed = true;
    if (best === d && last.includes(raw as Draft)) { dirty.add(d.key); unsent.add(d.key); } // the app closed before this one reached IndexedDB
  }
  if (dirty.size) { void store(); timer ??= setTimeout(() => void send(), UPLOAD); } if (changed) tell();
}

// ---------- leaving, in every way a phone or browser has ----------
const before = new Set<() => void>();
/** Runs f just before everything is written out, so an open activity can add the time spent on it. */
export const onLeave = (f: () => void) => { before.add(f); return () => { before.delete(f); }; };
export async function flushDrafts() { before.forEach(f => f()); await store(); await send(); if (navigator.onLine) await flush(); }
type AppPlugin = { addListener?: (name: string, f: (s: { isActive: boolean }) => void) => unknown };
if (typeof window !== "undefined") {
  const leave = () => { void flushDrafts().catch(() => {}); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") leave(); });
  for (const name of ["pagehide", "beforeunload"]) window.addEventListener(name, leave);
  for (const name of ["freeze", "pause"]) document.addEventListener(name, leave); // "freeze": a tab put to sleep. "pause": an Android or iOS wrapper going to the background.
  const app = (window as { Capacitor?: { Plugins?: { App?: AppPlugin } } }).Capacitor?.Plugins?.App; // present only inside a Capacitor wrapper
  try { app?.addListener?.("appStateChange", s => { if (!s.isActive) leave(); }); app?.addListener?.("pause", leave); } catch { /* the wrapper has no App plugin: the browser events above still fire */ }
  onWipe(() => { all = new Map(); dirty.clear(); unsent.clear(); try { localStorage.removeItem(LAST); localStorage.removeItem(PLACE); } catch { /* storage blocked */ } tell(); });
  onDraftRows(() => void loadDrafts());
}
