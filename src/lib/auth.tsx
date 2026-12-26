import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import type { Session, User } from "@supabase/supabase-js";
import { syncAll } from "./bytesizedDb";
import { endOnboardingSession, syncOnboarding } from "./onboarding";
import { endPrefsSession, syncPrefs } from "./prefs";
import { sb } from "./supabase";
import { envOk } from "./env";
import { ListSkeleton } from "../components/Skeleton";

export type Profile = { id: string; display_name: string | null; role: "learner" | "reviewer" | "admin"; created_at?: string };
/** `member` is true as soon as this device remembers a login, before the session is checked and also with no signal. Use it to decide what to show, and `user` for anything that talks to the server. */
type Ctx = { ready: boolean; member: boolean; id: string | null; name: string; session: Session | null; user: User | null; profile: Profile | null; refreshProfile: () => Promise<void>; leave: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ ready: false, member: false, id: null, name: "", session: null, user: null, profile: null, refreshProfile: async () => {}, leave: async () => {} });
export const useAuth = () => useContext(AuthCtx);

type Known = { id: string; name: string }; const KNOWN = "bs:member";
const recall = (): Known | null => { try { const k = JSON.parse(localStorage.getItem(KNOWN) ?? "null"); return typeof k?.id === "string" ? { id: k.id, name: String(k.name ?? "") } : null; } catch { return null; } };
const remember = (k: Known | null) => { try { if (k) localStorage.setItem(KNOWN, JSON.stringify(k)); else localStorage.removeItem(KNOWN); } catch { /* storage blocked */ } };

/** The stored session can be older than a change made on another device, so ask the server when there is one to ask. */
async function refreshPrefs(stored: User) {
  let user = stored; if (navigator.onLine) try { const { data } = await sb.auth.getUser(); if (data.user?.id === stored.id) user = data.user; } catch { /* use the stored copy */ }
  syncPrefs(user); syncOnboarding(user);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null); const [profile, setProfile] = useState<Profile | null>(null); const [ready, setReady] = useState(!envOk); const [known, setKnown] = useState(recall);
  const know = useCallback((k: Known | null) => { remember(k); setKnown(k); }, []);
  useEffect(() => {
    if (!envOk) return;
    let on = true;
    sb.auth.getSession().then(({ data, error }) => { if (!on) return; setSession(data.session); if (!data.session && !error && navigator.onLine) know(null); }).catch(() => {}).finally(() => { if (on) setReady(true); });
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s); if (!s) { endPrefsSession(); endOnboardingSession(); } if (event === "SIGNED_OUT") know(null);
      if (s) { syncOnboarding(s.user); const old = recall(); if (old?.id !== s.user.id) know({ id: s.user.id, name: String(s.user.user_metadata?.display_name ?? "") }); }
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && s) setTimeout(() => { void syncAll(event === "SIGNED_IN"); void refreshPrefs(s.user); }, 0); // never await Supabase calls inside this callback
    });
    const back = () => { void sb.auth.getSession().then(({ data }) => { setSession(data.session); if (data.session) return refreshPrefs(data.session.user); }).catch(() => {}); };
    window.addEventListener("online", back);
    return () => { on = false; data.subscription.unsubscribe(); window.removeEventListener("online", back); };
  }, [know]);
  const uid = session?.user.id;
  const refreshProfile = useCallback(async () => {
    if (!uid) return setProfile(null);
    try { const { data } = await sb.from("profiles").select("id,display_name,role,created_at").eq("id", uid).maybeSingle(); setProfile((data as Profile) ?? null); if (data) know({ id: uid, name: (data as Profile).display_name ?? "" }); } catch { /* offline: keep last profile */ }
  }, [uid, know]);
  useEffect(() => { refreshProfile(); }, [refreshProfile]);
  /** Signs out on this device. It also works with no signal, when the server cannot be told. */
  const leave = useCallback(async () => {
    try { await sb.auth.signOut({ scope: "local" }); } catch { /* cleared below */ }
    try { for (const k of Object.keys(localStorage)) if (/^sb-.+-auth-token/.test(k)) localStorage.removeItem(k); } catch { /* storage blocked */ }
    endPrefsSession(); endOnboardingSession(); know(null); setSession(null); setProfile(null);
  }, [know]);
  const value = useMemo(() => ({ ready, member: !!session || !!known, id: session?.user.id ?? known?.id ?? null, name: profile?.display_name || known?.name || "", session, user: session?.user ?? null, profile, refreshProfile, leave }), [ready, known, session, profile, refreshProfile, leave]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, member, user } = useAuth(); const loc = useLocation();
  if (!ready) return <main className="page"><ListSkeleton rows={3} label="Checking your session" /></main>;
  if (!user && member) return <main className="page"><h1 className="title">This page needs a connection</h1><p>You are still logged in on this device. Your account could not be reached just now, so try again when you have signal.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></main>;
  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  return <>{children}</>;
}
