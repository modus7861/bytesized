import { useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import type { User } from "@supabase/supabase-js";
import { decodeAvatar, DEFAULT_AVATAR, encodeAvatar, type Avatar } from "../avatar";
import { decodeMix, DEFAULT_MIX, encodeMix, isCert, type Mix, pickPref, PREF_OK, type Pref, type PrefKey } from "../prefs";
import type { Cert } from "../types";
import { forgetOnboarding, isFresh } from "./onboarding";
import { sb } from "./supabase";

// The device copy is what the app uses. The account copy lives in the sign-in metadata, so it needs no table of its own.
const KEYS: PrefKey[] = ["avatar", "sound", "mix", "path"]; const subs = new Set<() => void>();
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
export const saveAvatar = (a: Avatar) => save("avatar", encodeAvatar(a));
export const saveSound = (on: boolean) => save("sound", on ? "on" : "off");
export const saveMix = (m: Mix) => save("mix", encodeMix(m));
export const savePath = (c: Cert | null) => save("path", c ?? "none");

/** Runs when a session opens or the connection returns. */
export function syncPrefs(user: User) {
  uid = user.id; const m = user.user_metadata ?? {}; const send: PrefKey[] = [];
  for (const k of KEYS) {
    const r = pickPref(k, saved[k], k in m ? { value: m[k], at: m[`${k}_at`] } : null, user.id);
    if (r.use?.value !== saved[k]?.value || r.use?.owner !== saved[k]?.owner) store(k, r.use);
    if (r.upload) send.push(k);
  }
  if (send.length && platform.online()) void upload(send);
}
export const endPrefsSession = () => { uid = null; };
/** Where a learner goes after signing in: a new account to its welcome, everyone else straight to study, or to choose a path first. */
export const homeFor = (user: User) => isFresh(user) ? "/welcome" : (activePath() && saved.path?.owner !== undefined && (saved.path!.owner === null || saved.path!.owner === user.id)) || (!saved.path && isCert(user.user_metadata?.path)) ? "/home" : "/paths";
/** The front door for someone this device remembers. Null means wait a moment: the session is still being checked and nothing saved here answers it. */
export const entryFor = (member: boolean, ready: boolean, user: User | null): string | null => !member ? "/" : user ? homeFor(user) : activePath() ? "/home" : ready || !platform.online() ? "/paths" : null;

// The theme stays on the device: a phone and a desktop can differ. Each app applies it before the first paint.
export type Theme = "dark" | "light";
export const useTheme = () => useSyncExternalStore(watch, platform.theme);
export function saveTheme(t: Theme) { platform.applyTheme(t); try { platform.store.setItem("bs:theme", t); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); }
