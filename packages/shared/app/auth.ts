import { createContext, createElement, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { platform } from "@bytesized/platform";
import type { Session, User } from "@supabase/supabase-js";
import { accept, accessNow, isAdmin, openAccess, signedIn, signedOut, useAdmin, willLeave } from "./access";
import { syncAll } from "./bytesizedDb";
import { endOnboardingSession, syncOnboarding } from "./onboarding";
import { endPrefsSession, openPrefs, syncPrefs } from "./prefs";
import { beginReset, endReset, resetting } from "./resetting";
import { arrival, sb } from "./supabase";
import { envOk } from "./env";

export type Profile = { id: string; display_name: string | null; role: "learner" | "reviewer" | "admin"; created_at?: string };
/** `member` is true as soon as this device remembers a login, before the session is checked and also with no signal. Use it to decide what to show, and `user` for anything that talks to the server. */
type Ctx = { ready: boolean; member: boolean; /** This account oversees and does not study. */ admin: boolean; id: string | null; name: string; session: Session | null; user: User | null; profile: Profile | null; refreshProfile: () => Promise<void>; leave: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ ready: false, member: false, admin: false, id: null, name: "", session: null, user: null, profile: null, refreshProfile: async () => {}, leave: async () => {} });
export const useAuth = () => useContext(AuthCtx);

type Known = { id: string; name: string }; const KNOWN = "bs:member";
const recall = (): Known | null => { try { const k = JSON.parse(platform.store.getItem(KNOWN) ?? "null"); return typeof k?.id === "string" ? { id: k.id, name: String(k.name ?? "") } : null; } catch { return null; } };
const remember = (k: Known | null) => { try { if (k) platform.store.setItem(KNOWN, JSON.stringify(k)); else platform.store.removeItem(KNOWN); } catch { /* storage blocked */ } };

/** Reads whether this device may go on. The phone app waits for it before it opens any material. */
export const readAccess = () => openAccess(recall()?.id ?? null);

/** Whether study material may be opened or fetched: someone is logged in, their access is on, and no password reset is waiting. A super admin account does not study. */
export const mayStudy = () => { const k = recall(); return !!k && !resetting() && !isAdmin(k.id) && accessNow().view === "open"; };

/** The stored session can be older than a change made on another device, so ask the server when there is one to ask. */
async function refreshPrefs(stored: User) {
  openPrefs(stored);
  let user = stored; if (platform.online()) try { const { data } = await sb.auth.getUser(); if (data.user?.id === stored.id) user = data.user; } catch { /* use the stored copy */ }
  syncPrefs(user); syncOnboarding(user);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null); const [profile, setProfile] = useState<Profile | null>(null); const [ready, setReady] = useState(!envOk); const [known, setKnown] = useState(recall);
  const know = useCallback((k: Known | null) => { remember(k); setKnown(k); }, []);
  useEffect(() => {
    void readAccess(); if (!envOk) return;
    let on = true; if (arrival.recovery && !arrival.error) beginReset(); // before the first page is chosen
    sb.auth.getSession().then(({ data, error }) => { if (!on) return; setSession(data.session); if (!data.session && !error) { endReset(); know(null); } }).catch(() => {}).finally(() => { if (on) setReady(true); });
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s); if (!s) { endPrefsSession(); endOnboardingSession(); } if (event === "SIGNED_OUT") { endReset(); signedOut(); know(null); setProfile(null); } if (event === "PASSWORD_RECOVERY") beginReset();
      if (s) { syncOnboarding(s.user); const old = recall(); if (old?.id !== s.user.id) know({ id: s.user.id, name: String(s.user.user_metadata?.display_name ?? "") }); }
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION" || event === "PASSWORD_RECOVERY") && s) setTimeout(() => { void readAccess().then(() => signedIn(s)).catch(() => {}).then(() => syncAll(event === "SIGNED_IN")); void refreshPrefs(s.user); }, 0); else if (event === "TOKEN_REFRESHED" && s) setTimeout(() => { void accept(s); }, 0); // never await Supabase calls inside this callback
    });
    const back = () => { void sb.auth.getSession().then(({ data }) => { setSession(data.session); if (data.session) return refreshPrefs(data.session.user); }).catch(() => {}); };
    const off = platform.onOnline(back);
    /** Coming back to the app: take in the character chosen on another device, and find out if this sign-in was ended meanwhile. Asking for the user makes the client sign out by itself when it was. */
    let asked = Date.now(); const seen = platform.onVisible(() => { void sb.auth.getSession().then(({ data }) => { if (!data.session) return; openPrefs(data.session.user); if (!platform.online() || Date.now() - asked < 30_000) return; asked = Date.now(); return sb.auth.getUser(); }).catch(() => {}); });
    return () => { on = false; data.subscription.unsubscribe(); off(); seen(); };
  }, [know]);
  const uid = session?.user.id;
  const refreshProfile = useCallback(async () => {
    if (!uid) return setProfile(null);
    try { const { data } = await sb.from("profiles").select("id,display_name,role,created_at").eq("id", uid).maybeSingle(); setProfile((data as Profile) ?? null); if (data) know({ id: uid, name: (data as Profile).display_name ?? "" }); } catch { /* offline: keep last profile */ }
  }, [uid, know]);
  useEffect(() => { refreshProfile(); }, [refreshProfile]);
  /** Signs out on this device. It also works with no signal, when the server cannot be told. */
  const leave = useCallback(async () => {
    willLeave(); endReset();
    try { await sb.auth.signOut({ scope: "local" }); } catch { /* cleared below */ }
    try { for (const k of platform.store.keys()) if (/^sb-.+-auth-token/.test(k)) platform.store.removeItem(k); } catch { /* storage blocked */ }
    if (envOk && platform.forget) { const key = `sb-${new URL(platform.supabaseUrl).hostname.split(".")[0]}-auth-token`; for (const k of [key, `${key}-code-verifier`, `${key}-user`]) await platform.forget(k).catch(() => {}); }
    endPrefsSession(); endOnboardingSession(); know(null); setSession(null); setProfile(null);
  }, [know]);
  const id = session?.user.id ?? known?.id ?? null; const admin = useAdmin(id);
  const value = useMemo(() => ({ ready, member: !!session || !!known, admin, id, name: profile?.display_name || known?.name || "", session, user: session?.user ?? null, profile, refreshProfile, leave }), [ready, known, admin, id, session, profile, refreshProfile, leave]);
  return createElement(AuthCtx.Provider, { value }, children);
}
