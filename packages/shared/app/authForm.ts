import { useEffect, useRef, useState } from "react";
import { platform } from "@bytesized/platform";
import { envOk } from "./env";
import { sb } from "./supabase";

/** Logging in, signing up and email links: what is typed, what is checked, and what to say. Each app draws its own form around it. */
export type Mode = "signin" | "signup" | "link";
export type AuthNote = { kind: "ok" | "err"; text: string } | null;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const friendly = (m: string) => /not authorized/i.test(m) ? "New accounts are not open to this address yet, because our email service is still being set up. Please try again later." : /invalid login/i.test(m) ? "Email or password is incorrect." : /not confirmed/i.test(m) ? "Confirm your email first. Check your inbox for the link, or send it again." : /rate limit|too many/i.test(m) ? "Too many attempts. Wait a minute and try again." : /fetch|network/i.test(m) ? "Could not reach the server. Check your connection." : /already registered/i.test(m) ? "An account with this email already exists. Log in instead." : /weak|password/i.test(m) ? "Choose a longer, less common password." : "That did not work. Try again in a minute.";

export function useAuthForm(mode: Mode, cameWith: string) {
  const redirectTo = platform.returnTo("/login");
  const [email, typeEmail] = useState(""); const [pw, typePw] = useState(""); const [pw2, typePw2] = useState(""); const [name, setName] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [note, setNote] = useState<AuthNote>(cameWith ? { kind: "err", text: /expired|invalid/i.test(cameWith) ? "That email link has expired or was already used. Log in, or ask for a new one below." : "That email link did not work. Ask for a new one below." } : null);
  const [sentTo, setSentTo] = useState<"" | "signup" | "link">(""); const [cool, setCool] = useState(0);
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); }, [cool]);
  const validate = () => { const e: Record<string, string> = {};
    if (!EMAIL.test(email.trim())) e.email = "Enter a valid email address.";
    if (mode !== "link" && pw.length < 8) e.pw = "Use at least 8 characters.";
    if (mode === "signup" && pw2 !== pw) e.pw2 = "Passwords do not match."; setErrs(e); return !Object.keys(e).length; };
  const guard = () => { if (!envOk) { setNote({ kind: "err", text: "Accounts are off right now. Try again later." }); return false; } if (!platform.online()) { setNote({ kind: "err", text: "You are offline. Try again when you reconnect." }); return false; } return true; };

  const sendLink = async () => { const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo, data: { onboarding_completed: false } } }); if (error) throw error; setSentTo("link"); setCool(30); setNote({ kind: "ok", text: `Log-in link sent to ${email.trim()}.` }); };
  const submit = async () => { setNote(null); if (!validate() || !guard()) return; setBusy(true);
    try {
      if (mode === "signin") { const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pw }); if (error) throw error; }
      else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: redirectTo, data: { display_name: name.trim(), onboarding_completed: false } } }); if (error) throw error;
        if (data.user && data.user.identities?.length === 0) setNote({ kind: "err", text: "An account with this email already exists. Log in instead." });
        else if (!data.session) { setSentTo("signup"); setCool(30); setNote({ kind: "ok", text: `Confirmation email sent to ${email.trim()}. Tap the button in it and you are signed in. It can take a minute, so check spam too.` }); }
      } else await sendLink();
    } catch (e: any) { if (/not confirmed/i.test(e?.message ?? "")) setSentTo("signup"); setNote({ kind: "err", text: friendly(e?.message ?? "Something went wrong.") }); } finally { setBusy(false); } };
  /** The link may have been opened somewhere else: another browser, a laptop. Coming back to this page then signs in with what was typed here, so nobody types it twice. */
  const waiting = useRef({ email, pw, on: false }); waiting.current = { email: email.trim(), pw, on: sentTo === "signup" && mode === "signup" && !!pw };
  useEffect(() => platform.onVisible(() => { const w = waiting.current; if (!w.on || !envOk || !platform.online()) return; void sb.auth.getSession().then(({ data }) => { if (!data.session && waiting.current.on) return sb.auth.signInWithPassword({ email: w.email, password: w.pw }); }).catch(() => {}); }), []);
  const resend = async () => { if (cool > 0 || !guard()) return; setBusy(true); try {
      if (sentTo === "signup") { const { error } = await sb.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: redirectTo } }); if (error) throw error; setCool(30); setNote({ kind: "ok", text: "Email sent again." }); } else await sendLink();
    } catch (e: any) { setNote({ kind: "err", text: friendly(e?.message ?? "Could not resend.") }); } finally { setBusy(false); } };
  const forgot = async () => { setNote(null); if (!EMAIL.test(email.trim())) { setErrs({ email: "Enter your email first." }); return; } if (!guard()) return; setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: platform.returnTo("/account") }); setBusy(false);
    setNote(error ? { kind: "err", text: friendly(error.message) } : { kind: "ok", text: "Password reset link sent. It opens your account page where you can set a new password." }); };

  const setEmail = (v: string) => { typeEmail(v); setErrs({ ...errs, email: "" }); }, setPw = (v: string) => { typePw(v); setErrs({ ...errs, pw: "" }); }, setPw2 = (v: string) => { typePw2(v); setErrs({ ...errs, pw2: "" }); };
  const checkEmail = () => { if (email && !EMAIL.test(email.trim())) setErrs({ ...errs, email: "Enter a valid email address." }); };
  return { email, setEmail, pw, setPw, pw2, setPw2, name, setName, errs, checkEmail, busy, note, sentTo, cool, clear: () => { setErrs({}); setNote(null); setSentTo(""); }, submit, resend, forgot };
}
