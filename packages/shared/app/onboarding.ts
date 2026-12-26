import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { platform } from "@bytesized/platform";
import { isCert } from "../prefs";
import type { Cert } from "../types";
import { sb } from "./supabase";

/**
 * Remembers that the welcome is over. The device knows first, so it works offline, and the account learns when there is a
 * connection. The account copy sits in the sign-in metadata as `onboarding_completed`, so it needs no table.
 */
type Done = { at: string; owner: string };
const KEY = "bs:onboarding", INTENT = "bs:intent", PARTY = "bs:party";
const get = <T,>(k: string): T | null => { try { return JSON.parse(platform.store.getItem(k) ?? "null") as T | null; } catch { return null; } };
const set = (k: string, v: unknown) => { try { if (v === null) platform.store.removeItem(k); else platform.store.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: kept for this visit only */ } };
let done: Done | null = get<Done>(KEY); let user: User | null = null; const subs = new Set<() => void>();
const mark = (owner: string) => { done = { at: new Date().toISOString(), owner }; set(KEY, done); subs.forEach(f => f()); };

const mine = (id: string | null) => !!id && done?.owner === id;
/** True once this account finished or skipped the welcome. */
export const useOnboarded = (id: string | null) => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => mine(id));
/** Only accounts created since the welcome exists carry the mark, so nobody who already knows the app is sent through it. */
export const isFresh = (u: User) => u.user_metadata?.onboarding_completed === false && !mine(u.id);

const upload = async () => { try { await sb.auth.updateUser({ data: { onboarding_completed: true } }); } catch { /* offline: sent when the connection returns */ } };
export function finishOnboarding(id: string | null) { if (!id) return; mark(id); if (user?.id === id && user.user_metadata?.onboarding_completed !== true && platform.online()) void upload(); }
/** Runs when a session opens or the connection returns. Done on either side means done on both. */
export function syncOnboarding(u: User) {
  user = u; const there = u.user_metadata?.onboarding_completed;
  if (there === true) { if (!mine(u.id)) mark(u.id); } else if (there === false && mine(u.id) && platform.online()) void upload();
}
export const endOnboardingSession = () => { user = null; };
export const forgetOnboarding = () => { done = null; set(KEY, null); set(INTENT, null); subs.forEach(f => f()); };

/** The exam a guest picked before signing up. Kept on the device, because the confirmation email opens a new tab. */
export const setIntent = (c: Cert | null) => set(INTENT, c && { cert: c, at: Date.now() });
export const intent = (): Cert | null => { const i = get<{ cert: unknown; at: number }>(INTENT); return i && isCert(i.cert) && Date.now() - i.at < 7 * 864e5 ? i.cert : null; };
/** One celebration waits for the first time Home opens after the welcome. */
export const planParty = () => set(PARTY, 1);
export const takeParty = () => { const p = get<number>(PARTY); if (p) set(PARTY, null); return !!p; };
