import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { Session, User } from "@supabase/supabase-js";
import { syncAll } from "./bytesizedDb";
import { endPrefsSession, syncPrefs } from "./prefs";
import { sb } from "./supabase";
import { envOk } from "./env";
import { ListSkeleton } from "../components/Skeleton";

export type Profile = { id: string; display_name: string | null; role: "learner" | "reviewer" | "admin"; created_at?: string };
type Ctx = { ready: boolean; session: Session | null; user: User | null; profile: Profile | null; refreshProfile: () => Promise<void> };
const AuthCtx = createContext<Ctx>({ ready: false, session: null, user: null, profile: null, refreshProfile: async () => {} });
export const useAuth = () => useContext(AuthCtx);

/** The stored session can be older than a change made on another device, so ask the server when there is one to ask. */
async function refreshPrefs(stored: User) {
  let user = stored; if (navigator.onLine) try { const { data } = await sb.auth.getUser(); if (data.user?.id === stored.id) user = data.user; } catch { /* use the stored copy */ }
  syncPrefs(user);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null); const [profile, setProfile] = useState<Profile | null>(null); const [ready, setReady] = useState(!envOk);
  useEffect(() => {
    if (!envOk) return;
    let on = true;
    sb.auth.getSession().then(({ data }) => { if (on) setSession(data.session); }).catch(() => {}).finally(() => { if (on) setReady(true); });
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s); if (!s) endPrefsSession();
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && s) setTimeout(() => { void syncAll(event === "SIGNED_IN"); void refreshPrefs(s.user); }, 0); // never await Supabase calls inside this callback
    });
    const back = () => { void sb.auth.getSession().then(({ data }) => { if (data.session) return refreshPrefs(data.session.user); }).catch(() => {}); };
    window.addEventListener("online", back);
    return () => { on = false; data.subscription.unsubscribe(); window.removeEventListener("online", back); };
  }, []);
  const uid = session?.user.id;
  const refreshProfile = useCallback(async () => {
    if (!uid) return setProfile(null);
    try { const { data } = await sb.from("profiles").select("id,display_name,role,created_at").eq("id", uid).maybeSingle(); setProfile((data as Profile) ?? null); } catch { /* offline: keep last profile */ }
  }, [uid]);
  useEffect(() => { refreshProfile(); }, [refreshProfile]);
  const value = useMemo(() => ({ ready, session, user: session?.user ?? null, profile, refreshProfile }), [ready, session, profile, refreshProfile]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, user } = useAuth(); const loc = useLocation();
  if (!ready) return <main className="page"><ListSkeleton rows={3} label="Checking your session" /></main>;
  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  return <>{children}</>;
}
