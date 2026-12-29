import { useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import type { User } from "@supabase/supabase-js";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar, type Avatar } from "../avatar";
import { decodeMix, DEFAULT_MIX, encodeMix, isCert, type Mix, pickPref, PREF_OK, type Pref, type PrefKey } from "../prefs";
import { CONSOLE } from "../doors";
import type { Cert } from "../types";
import { forgetOnboarding, isFresh } from "./onboarding";
import { sb } from "./supabase";

// The device copy is what the app draws. Sound, mix and path have their account copy in the sign-in metadata. The character has it in the learner's profile, see below.
const KEYS: PrefKey[] = ["avatar", "sound", "mix", "path"], META: PrefKey[] = ["sound", "mix", "path"]; const subs = new Set<() => void>();
const read = (k: PrefKey): Pref | null => { try { const v = JSON.parse(platform.store.getItem(`bs:${k}`) ?? "null"); return v && PREF_OK[k](v.value) ? v : null; } catch { return null; } };
const saved = Object.fromEntries(KEYS.map(k => [k, read(k)])) as Record<PrefKey, Pref | null>;
if (!saved.path) try { const c = platform.store.getItem("bs:cert"); if (PREF_OK.path(c)) saved.path = { value: c!, at: "", owner: null }; } catch { /* storage blocked */ } // from before paths existed
let avatar: Avatar = decodeAvatar(saved.avatar?.value) ?? DEFAULT_AVATAR; let mix: Mix = decodeMix(saved.mix?.value) ?? DEFAULT_MIX;

function store(k: PrefKey, v: Pref | null) {
  saved[k] = v; if (k === "avatar") avatar = decodeAvatar(v?.value) ?? DEFAULT_AVATAR; if (k === "mix") mix = decodeMix(v?.value) ?? DEFAULT_MIX;
  try { if (v) platform.store.setItem(`bs:${k}`, JSON.stringify(v)); else platform.store.removeItem(`bs:${k}`); } catch { /* storage blocked: kept for this visit */ }
  subs.forEach(f => f());
}
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const calm = () => platform.calm();
/** On unless the learner said otherwise, or their browser asks for less. */
export const soundOn = () => (saved.sound ? saved.sound.value === "on" : !platform.quiet());
let buzzes = (() => { try { return platform.store.getItem("bs:buzz") !== "off"; } catch { return true; } })();
/** Whether the phone may vibrate. Kept on the device, like the theme. */
export const buzzOn = () => buzzes; export const useBuzz = () => useSyncExternalStore(watch, buzzOn);
export const saveBuzz = (on: boolean) => { buzzes = on; try { platform.store.setItem("bs:buzz", on ? "on" : "off"); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); };
let dances = (() => { try { return platform.store.getItem("bs:dance") !== "off"; } catch { return true; } })();
/** Whether characters may dance during a long wait. Kept on the device, like the theme. */
export const useDances = () => useSyncExternalStore(watch, () => dances);
export const saveDances = (on: boolean) => { dances = on; try { platform.store.setItem("bs:dance", on ? "on" : "off"); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); };
/** The one path being studied. A single value, so two can never be active at once. */
export const activePath = (): Cert | null => (isCert(saved.path?.value) ? saved.path!.value as Cert : null);
export const mixNow = () => mix;
export const useMix = () => useSyncExternalStore(watch, mixNow);
export const avatarNow = () => avatar;
export const useAvatar = () => useSyncExternalStore(watch, avatarNow);
export const useSound = () => useSyncExternalStore(watch, soundOn);
export const usePath = () => useSyncExternalStore(watch, activePath);
export const forgetPrefs = () => { KEYS.forEach(k => store(k, null)); forgetOnboarding(); try { platform.store.removeItem("bs:cert"); } catch { /* storage blocked */ } };

let uid: string | null = null; // whose session is open, so a choice is saved under the right account
async function upload(keys: PrefKey[]) {
  const data = Object.fromEntries(keys.flatMap(k => saved[k] ? [[k, saved[k]!.value], [`${k}_at`, saved[k]!.at]] : []));
  try { await sb.auth.updateUser({ data }); } catch { /* offline: sent when the connection returns */ }
}
function save(k: PrefKey, value: string) { store(k, { value, at: new Date().toISOString(), owner: uid }); if (uid && platform.online()) void upload([k]); }
export const saveSound = (on: boolean) => save("sound", on ? "on" : "off");
export const saveMix = (m: Mix) => save("mix", encodeMix(m));
export const savePath = (c: Cert | null) => save("path", c ?? "none");

const reconcile = (keys: PrefKey[], user: User) => {
  const m = user.user_metadata ?? {}; const send: PrefKey[] = [];
  for (const k of keys) {
    const r = pickPref(k, saved[k], k in m ? { value: m[k], at: m[`${k}_at`] } : null, user.id);
    if (r.use?.value !== saved[k]?.value || r.use?.owner !== saved[k]?.owner) store(k, r.use);
    if (r.upload) send.push(k);
  }
  if (send.length && platform.online()) void upload(send);
};
/** Runs when a session opens or the connection returns. */
export function syncPrefs(user: User) { if (uid === user.id && fresh && !older) who = user; else openPrefs(user); reconcile(META, user); }

// ---------- the character ----------
// One character per learner. The profile row on the server decides. The device keeps a copy to draw from, and that copy is also the queue: a choice that is not `sent` yet goes up first,
// with its age instead of its time, and the server answers with whichever choice is newest. Every other device hears about it at once, or when it is next opened.
type Row = { avatar_id?: string | null; avatar_accessories?: string | null; avatar_updated_at?: string | null };
let who: User | null = null, older = false, fresh = false; // `older`: a server from before the profile had a character. `fresh`: the server has answered since the app was opened
const mine = () => { const a = saved.avatar; return a && uid && (a.owner === null || a.owner === uid) ? a : null; };
const fromRow = (r: Row | null | undefined): Pref | null => { const value = r?.avatar_id && r.avatar_accessories ? `v3.${r.avatar_id}.${r.avatar_accessories}` : null; const at = Date.parse(r?.avatar_updated_at ?? ""); return value && PREF_OK.avatar(value) && uid ? { value, at: new Date(at || 0).toISOString(), owner: uid, sent: true } : null; };
const missing = (e: { code?: string }) => ["42703", "PGRST202", "PGRST204", "42883"].includes(e.code ?? "");
/** Takes the server's answer, unless something newer is already here. */
function take(r: Pref | null) { const a = mine(); if (!r || (a && !a.sent) || (a?.sent && a.at >= r.at)) return; if (a?.value === r.value) saved.avatar = r; else store("avatar", r); }
async function exchange(me: User) {
  const a = mine();
  if (a && !a.sent) {
    const [, p_id, ...worn] = a.value.split("."); const made = Date.parse(a.at); const { data, error } = await sb.rpc("save_avatar", { p_id, p_accessories: worn.join("."), p_age_ms: made ? Math.max(0, Date.now() - made) : 864e5 }); if (uid !== me.id) return;
    if (error) { if (!missing(error)) throw error; older = true; fresh = true; return reconcile(["avatar"], me); }
    const r = fromRow((data as Row[] | null)?.[0]); if (!r) throw new Error("no answer"); older = false; fresh = true; if (saved.avatar === a) store("avatar", r); else again = true; return; // chosen again meanwhile: that one goes next
  }
  const { data, error } = await sb.from("profiles").select("avatar_id,avatar_accessories,avatar_updated_at").eq("id", me.id).maybeSingle(); if (uid !== me.id) return;
  if (error) { if (!missing(error)) throw error; older = true; fresh = true; return reconcile(["avatar"], me); }
  older = false; fresh = true; const row = data as Row | null; if (row?.avatar_id) { take(fromRow(row)); if (!mine() && saved.avatar) store("avatar", null); return; }
  const m = me.user_metadata ?? {}; const first = a ?? (PREF_OK.avatar(m.avatar) ? { value: m.avatar as string, at: String(m.avatar_at ?? "") } : null); // nothing there yet: what this device or the sign-in data knows goes up
  if (row && first) { store("avatar", { value: first.value, at: first.at, owner: me.id }); again = true; } else if (!mine() && saved.avatar) store("avatar", null);
}
let running: Promise<void> | null = null, again = false, tries = 0, timer: ReturnType<typeof setTimeout> | undefined;
/** Sends what waits here and takes in what changed elsewhere. One run at a time. A failed run comes back by itself. */
export function syncLook(): Promise<void> {
  clearTimeout(timer); if (!who || !platform.online()) return Promise.resolve(); if (running) { again = true; return running; }
  running = exchange(who).then(() => { tries = 0; }, () => { if (tries++ < 5) timer = setTimeout(() => void syncLook(), 4000 * 2 ** tries); }).then(() => { running = null; subs.forEach(f => f()); if (again) { again = false; return syncLook(); } }); return running;
}
let live: { uid: string; stop: () => void } | null = null; const hush = () => { live?.stop(); live = null; };
function listen(id: string) {
  if (live?.uid === id || !platform.visible()) return; hush();
  try { const c = sb.channel(`look-${id}`).on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: `id=eq.${id}` }, x => { if (uid === id) take(fromRow(x.new as Row)); }).subscribe(); live = { uid: id, stop: () => { void sb.removeChannel(c).catch(() => {}); } }; } catch { /* no live updates: the next return asks */ }
}
let told = false;
/** Runs when a session opens, when the app comes back, and when the connection returns. */
export function openPrefs(user: User) {
  if (uid !== user.id) { fresh = false; tries = 0; } uid = user.id; who = user; if (!told) { told = true; platform.onLeave(() => { hush(); fresh = false; }); } listen(user.id); void syncLook();
}
export function saveAvatar(a: Avatar) { store("avatar", { value: encodeAvatar(a), at: new Date().toISOString(), owner: uid }); tries = 0; void syncLook(); }
/** Whether every device shows, or will show, the character that is drawn here. */
export const lookSaved = () => !!saved.avatar?.sent || (older && platform.online()); export const useLookSaved = () => useSyncExternalStore(watch, lookSaved, lookSaved);
/** Whether the character here is the one the server knows, so it may be copied to the leaderboard card. */
export const lookKnown = () => fresh && lookSaved();
export const endPrefsSession = () => { uid = null; who = null; fresh = false; clearTimeout(timer); hush(); };
/** Where a learner goes after signing in: a new account to its welcome, everyone else straight to study, or to choose a path first. A super admin goes to the console. */
export const homeFor = (user: User, admin: boolean) => admin ? CONSOLE : isFresh(user) ? "/welcome" : (activePath() && saved.path?.owner !== undefined && (saved.path!.owner === null || saved.path!.owner === user.id)) || (!saved.path && isCert(user.user_metadata?.path)) ? "/home" : "/paths";
/** Where the app opens. Without an account that is always the log-in page. For someone this device remembers, Null means wait a moment: the session is still being checked and nothing saved here answers it. */
export const entryFor = (member: boolean, ready: boolean, user: User | null, admin: boolean): string | null => !member ? "/login" : admin ? CONSOLE : user ? homeFor(user, admin) : activePath() ? "/home" : ready || !platform.online() ? "/paths" : null;

// The theme stays on the device: a phone and a desktop can differ. Each app applies it before the first paint.
export type Theme = "dark" | "light";
export const useTheme = () => useSyncExternalStore(watch, platform.theme);
export function saveTheme(t: Theme) { platform.applyTheme(t); try { platform.store.setItem("bs:theme", t); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); }
