import { useEffect, useState, useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import { verifyCode } from "./admin";
import { useAuth } from "./auth";
import { EMAIL, friendly, type AuthNote } from "./authForm";
import { envOk } from "./env";
import { resetting, watchReset, endReset } from "./resetting";
import { sb } from "./supabase";
import { RESET } from "../doors";

/** Asking for a reset link, and setting the new password. Each app draws its own page around these. */
const AGAIN = 60; // seconds: the server refuses a second email sooner than this
let last = { email: "", until: 0 }; const left = () => Math.max(0, Math.ceil((last.until - Date.now()) / 1000)); // kept while the app is open, so leaving the page and coming back does not start over
/** The address typed on the log-in page, so nobody types it twice. It never travels in an address bar. */
export const carryEmail = (email: string) => { if (email.trim() !== last.email) last = { email: email.trim(), until: last.until }; };
const offline = "You are offline. Try again when you reconnect.";
const phone = () => platform.device().platform !== "web";

export function useForgot() {
  const [email, type] = useState(last.email); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false); const [note, setNote] = useState<AuthNote>(null); const [cool, setCool] = useState(left);
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(left()), 1000); return () => clearTimeout(t); }, [cool]);
  const send = async () => {
    if (busy || cool > 0) return; const to = email.trim(); setNote(null); if (!EMAIL.test(to)) return setErr("Enter the email you signed up with.");
    if (!envOk) return setNote({ kind: "err", text: "Accounts are off right now. Try again later." }); if (!platform.online()) return setNote({ kind: "err", text: offline }); setBusy(true);
    try {
      const { error } = await sb.auth.resetPasswordForEmail(to, { redirectTo: platform.returnTo(RESET) }); if (error) throw error;
      last = { email: to, until: Date.now() + AGAIN * 1000 }; setSent(true); setCool(left()); // the same words whether or not the account exists, so nobody can use this page to find out who has one
      setNote({ kind: "ok", text: `If ${to} has an account, a reset link is on its way. It works once, for one hour, and it can take a minute to arrive. Check spam too.` });
    } catch (e: any) { const m = String(e?.message ?? ""); if (/rate limit|too many|only request this after/i.test(m)) { last = { email: to, until: Date.now() + AGAIN * 1000 }; setCool(left()); } setNote({ kind: "err", text: friendly(m) }); } finally { setBusy(false); }
  };
  const tips = [phone() ? "Open the email on this phone. The link brings you straight back into the app, and it only works on the phone that asked." : "Open the email in any browser. The link brings you to a page where you set the new password.", "If the page says the link was already used, a mail scanner may have opened it first. Send a new one here and open it right away."];
  return { email, setEmail: (v: string) => { type(v); setErr(""); }, err, busy, sent, note, cool, send, tips };
}

export const useResetting = () => useSyncExternalStore(watchReset, resetting, resetting);
/** `busy` while a link is being traded for a session, `error` when that failed. */
export function useReset(busy = false, error = "") {
  const { ready, session, leave } = useAuth(); const on = useResetting(); const [pw, typePw] = useState(""); const [pw2, typePw2] = useState(""); const [errs, setErrs] = useState<Record<string, string>>({}); const [saving, setSaving] = useState(false); const [step, setStep] = useState(false); const [code, typeCode] = useState("");
  const [note, setNote] = useState<AuthNote>(null); const [done, setDone] = useState(false); const [spent, setSpent] = useState(false); const [others, setOthers] = useState<"ask" | "busy" | "done" | "failed">("ask");
  const view: "wait" | "form" | "dead" | "done" = done ? "done" : busy || (!ready && !error) ? "wait" : error || spent || !on || (!session && platform.online()) ? "dead" : "form";
  const save = async () => {
    const e: Record<string, string> = {}; if (pw.length < 8) e.pw = "Use at least 8 characters."; if (pw2 !== pw) e.pw2 = "Passwords do not match."; setErrs(e); setNote(null); if (Object.keys(e).length || saving) return;
    if (!platform.online()) return setNote({ kind: "err", text: offline }); setSaving(true);
    try {
      if (step) { const bad = await verifyCode(code.trim()); if (bad) return setErrs({ code: bad }); } // an account with an authenticator app also needs its code
      const { error: no } = await sb.auth.updateUser({ password: pw }); if (no) throw no; typePw(""); typePw2(""); setDone(true); endReset();
    } catch (x: any) {
      const m = `${x?.code ?? ""} ${x?.message ?? ""}`; if (/session_not_found|session missing|session_expired|bad_jwt|user_not_found|refresh_token/i.test(m)) { setSpent(true); return; }
      if (/insufficient_aal|aal2/i.test(m)) { setStep(true); setNote({ kind: "err", text: "This account has an authenticator app. Type its code as well, then save again." }); } else if (/same_password|different from the old/i.test(m)) setErrs({ pw: "This is your current password. Choose a new one." }); else if (/weak_password/i.test(m)) setErrs({ pw: "Choose a longer, less common password." }); else setNote({ kind: "err", text: /fetch|network|rate|too many/i.test(m) ? friendly(m) : "Your password did not change. Try again in a minute." });
    } finally { setSaving(false); }
  };
  /** Ends every other sign-in. This device stays in. */
  const signOutOthers = async () => { if (others === "busy") return; if (!platform.online()) return setOthers("failed"); setOthers("busy"); try { const { error: no } = await sb.auth.signOut({ scope: "others" }); setOthers(no ? "failed" : "done"); } catch { setOthers("failed"); } };
  /** Giving up means signing out: a reset link alone never opens the app. */
  const cancel = async () => { endReset(); await leave(); };
  return { view, pw, setPw: (v: string) => { typePw(v); setErrs({}); }, pw2, setPw2: (v: string) => { typePw2(v); setErrs({}); }, step, code, setCode: (v: string) => { typeCode(v); setErrs({}); }, errs, saving, note, save, others, signOutOthers, cancel };
}
export const DEAD = "Reset links work once, for one hour. This one was already used, has run out, or was opened on another device. Mail scanners sometimes open a link before you do. Your old password still works until you set a new one.";
