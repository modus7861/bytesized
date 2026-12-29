import { type FormEvent, useEffect, useState } from "react";
import { useAuth } from "./auth";
import { sb } from "./supabase";

/** What a super admin can change about their own account. Each app draws its own page around it. */
const FAILED = "That did not save. Check your connection and try again.";
export function useOwnAccount() {
  const { user, profile, refreshProfile } = useAuth(); const [name, setName] = useState(profile?.display_name ?? ""); const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [busy, setBusy] = useState<"" | "name" | "pw">(""); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { if (profile) setName(profile.display_name ?? ""); }, [profile]); const say = (ok: boolean, text: string) => setMsg({ ok, text });
  const saveName = async (e?: FormEvent) => { e?.preventDefault(); if (!user || busy) return; setBusy("name"); try { const { error } = await sb.from("profiles").update({ display_name: name.trim().slice(0, 60) || null }).eq("id", user.id); if (error) return say(false, FAILED); await refreshProfile(); say(true, "Display name saved."); } catch { say(false, FAILED); } finally { setBusy(""); } };
  const savePassword = async (e?: FormEvent) => {
    e?.preventDefault(); if (busy) return; if (pw.length < 8) return say(false, "Use at least 8 characters."); if (pw !== pw2) return say(false, "Passwords do not match."); setBusy("pw");
    try { const { error } = await sb.auth.updateUser({ password: pw }); if (!error) { setPw(""); setPw2(""); return say(true, "Password updated."); } const m = `${error.code ?? ""} ${error.message}`; say(false, /insufficient_aal|aal2/i.test(m) ? "Open the console and type the code from your authenticator app first. Then change the password." : /same_password|different from the old/i.test(m) ? "This is your current password. Choose a new one." : FAILED); } catch { say(false, FAILED); } finally { setBusy(""); }
  };
  return { name, setName, pw, setPw, pw2, setPw2, busy, msg, saveName, savePassword };
}
