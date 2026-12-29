import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { material } from "@bytesized/material";
import { newTrack, pause, readTrack, resume, type Track } from "../campaign";
import { buildStudy, type Study } from "../library";
import { stageOf, weight, WEAK, type Miscon, type Progress } from "../srs";
import { dayOf } from "../streak";
import type { Cert } from "../types";
import { accessNow, countPacks } from "./access";
import { getDays, getMisc, getPacks, getProgress, getScenarios, getTracks, getWithdrawn, onSynced, onWipe, saveTrack, syncAll } from "./bytesizedDb";
import { loadDrafts } from "./drafts";
import { activePath, savePath } from "./prefs";

/** One store for everything study needs: material, campaigns and this learner's tracks. Local first, refreshed in the background. */
type State = Study & { ready: boolean; tracks: Partial<Record<Cert, Track>>; progress: Map<string, Progress>; weak: Miscon[]; /** Every day practiced, as "2026-12-28". */ days: string[] };
let state: State = { ...buildStudy(material.base(), [], [], []), ready: false, tracks: {}, progress: new Map(), weak: [], days: [] };
const subs = new Set<() => void>(); const put = (p: Partial<State>) => { state = { ...state, ...p }; subs.forEach(f => f()); };
let known = "", seen = ""; let writing: Promise<unknown> = Promise.resolve();

export async function reload() {
  await writing.catch(() => {}); // never read an older copy over a change that is still being saved
  const none = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[]);
  const [rows, gone, packs, tracks, prog, misc, days] = await Promise.all([none(getScenarios()), none(getWithdrawn()), none(getPacks()), none(getTracks()), none(getProgress()), none(getMisc()), none(getDays()), loadDrafts()]);
  const stamp = JSON.stringify([rows.map(r => [r.slug, r.version]), gone, packs]); const was = known; const study = stamp === known ? {} : buildStudy(material.base(), packs, rows, gone); known = stamp;
  const mine = JSON.stringify([tracks, prog, misc, days]); if (stamp === was && mine === seen && state.ready) return; seen = mine; // several reloads run at the start, and most bring nothing new
  put({ ...study, ready: true, tracks: Object.fromEntries(tracks.map(t => [t.cert_code, readTrack(t.data)])), progress: new Map(prog.map(p => [p.scenario_id, p])), weak: misc.filter(m => weight(m) >= WEAK).sort((a, b) => weight(b) - weight(a)), days });
}
countPacks(() => material.count());
let begun = false;
function begin() { if (begun) return; begun = true; onSynced(() => void reload()); onWipe(() => void reload()); material.watch(() => { known = ""; void reload(); }); void reload().then(() => syncAll()).then(reload).catch(() => {}); }
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Material always comes from one exam at a time: the one asked for, or the active path. */
export function useStudy(cert?: Cert | null) {
  const s = useSyncExternalStore(watch, () => state); useEffect(begin, []); const lib = s.libs[cert ?? activePath() ?? "CC"];
  const terms = useMemo(() => new Map(lib.entries.map(e => [e.id, e])), [lib]);
  const label = useCallback((tag: string) => terms.get(tag)?.term ?? lib.lessons.find(l => l.at.includes(tag))?.title ?? tag.replaceAll("-", " "), [terms, lib]);
  return { ...s, lib, terms, label };
}
/** Shows today at once. The answer that earned it is saved on the device by the same step. */
export const markToday = (at = Date.now()) => { const day = dayOf(at); if (!state.days.includes(day)) put({ days: [...state.days, day].sort() }); };
export const trackOf = (c: Cert): Track => state.tracks[c] ?? newTrack();
/** Every change to a campaign goes through here: shown at once, saved on the device, then queued for the account. */
export function change(c: Cert, f: (t: Track) => Track): Track {
  const next = f(trackOf(c)); seen = ""; put({ tracks: { ...state.tracks, [c]: next } }); const save = writing.then(() => saveTrack(c, next)); writing = save.catch(() => {}); return next;
}
/** One path at a time. Starting another pauses the current one first, with its progress kept on the shelf. */
export function activate(c: Cert) { const from = activePath(); const only = accessNow().policy.tracks; if (from === c || (only && !only.includes(c))) return; if (from) change(from, pause); change(c, t => (t.paused ? resume(t) : t)); savePath(c); }
export function pauseActive() { const from = activePath(); if (from) change(from, pause); savePath(null); }

const RANK = { due: 0, new: 1, missed: 2, learning: 3, mastered: 4 } as const;
/** The next written incident on a path: due ones first, then new ones. Null while all of them rest. */
export function nextIncident(s: Pick<State, "libs" | "progress">, c: Cert) {
  const at = (id: string) => stageOf(s.progress.get(id)); const list = s.libs[c].questions.filter(q => ["log", "command", "policy"].includes(q.kind)).sort((a, b) => RANK[at(a.id)] - RANK[at(b.id)]); const q = list[0]; return q && ["due", "new"].includes(at(q.id)) ? q : null;
}
