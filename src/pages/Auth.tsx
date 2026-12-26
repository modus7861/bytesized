import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { arrival, sb } from "../lib/supabase";
import Buddy from "../components/Buddy";
import { Dots, ListSkeleton } from "../components/Skeleton";
import Character, { HOSTS } from "../components/Character";
import { entryFor, homeFor, useAvatar } from "../lib/prefs";
import { intent, isFresh } from "../lib/onboarding";
import { useAuth } from "../lib/auth";
import { envOk } from "../lib/env";
import Icon from "../components/Icon";
import { TRACKS } from "../data/tracks";
import { Notice } from "../components/Status";

type Mode = "signin" | "signup" | "link";
type Note = { kind: "ok" | "err"; text: string } | null;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const friendly = (m: string) => /not authorized/i.test(m) ? "New accounts are not open to this address yet, because our email service is still being set up. Please try again later." : /invalid login/i.test(m) ? "Email or password is incorrect." : /not confirmed/i.test(m) ? "Confirm your email first. Check your inbox for the link, or send it again." : /rate limit|too many/i.test(m) ? "Too many attempts. Wait a minute and try again." : /fetch|network/i.test(m) ? "Could not reach the server. Check your connection." : /already registered/i.test(m) ? "An account with this email already exists. Log in instead." : /weak|password/i.test(m) ? "Choose a longer, less common password." : "That did not work. Try again in a minute.";

export default function Auth() {
  const { user, ready, member } = useAuth(); const look = useAvatar(); const loc = useLocation(); const nav = useNavigate();
  const back = (loc.state as { from?: { pathname: string; search?: string } } | null)?.from; const [came] = useState({ ...arrival }); useEffect(() => { Object.assign(arrival, { fromEmail: false, recovery: false, error: "" }); }, []);
  const [link, setLink] = useState(false); const mode: Mode = loc.pathname === "/signup" ? "signup" : link ? "link" : "signin"; // the address decides, so Back and Forward work and nothing typed is lost
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [name, setName] = useState(""); const [show, setShow] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false); const [note, setNote] = useState<Note>(came.error ? { kind: "err", text: /expired|invalid/i.test(came.error) ? "That email link has expired or was already used. Log in, or ask for a new one below." : "That email link did not work. Ask for a new one below." } : null);
  const [sentTo, setSentTo] = useState<"" | "signup" | "link">(""); const [cool, setCool] = useState(0);
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); }, [cool]);
  const asked = new URLSearchParams(back?.pathname === "/paths" ? back.search : "").get("cert") ?? intent(); const chosen = TRACKS.find(t => t.code === asked)?.name;
  const redirectTo = `${location.origin}/login`;
  if (ready && user) return <Navigate to={came.recovery ? "/account" : back && !isFresh(user) ? `${back.pathname}${back.search ?? ""}` : homeFor(user)} replace />; // back to the page that asked, straight to study, or on to choosing a path
  if (!ready && (came.fromEmail || member && !entryFor(member, ready, user))) return <main className="page"><ListSkeleton rows={2} label="Signing you in" /></main>;
  if (member && !came.fromEmail) return <Navigate to={entryFor(member, ready, user) ?? "/paths"} replace />; // already logged in on this device, even if the server is out of reach

  const switchMode = (m: Mode) => { setLink(m === "link"); setErrs({}); setNote(null); setSentTo(""); const to = m === "signup" ? "/signup" : "/login"; if (to !== loc.pathname) nav(to, { replace: true, state: loc.state }); };
  const validate = () => { const e: Record<string, string> = {};
    if (!EMAIL.test(email.trim())) e.email = "Enter a valid email address.";
    if (mode !== "link" && pw.length < 8) e.pw = "Use at least 8 characters.";
    if (mode === "signup" && pw2 !== pw) e.pw2 = "Passwords do not match."; setErrs(e); return !Object.keys(e).length; };
  const guard = () => { if (!envOk) { setNote({ kind: "err", text: "Accounts are off right now. Try again later." }); return false; } if (!navigator.onLine) { setNote({ kind: "err", text: "You are offline. Try again when you reconnect." }); return false; } return true; };

  const sendLink = async () => { const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo, data: { onboarding_completed: false } } }); if (error) throw error; setSentTo("link"); setCool(30); setNote({ kind: "ok", text: `Log-in link sent to ${email.trim()}.` }); };
  const submit = async (ev: FormEvent) => { ev.preventDefault(); setNote(null); if (!validate() || !guard()) return; setBusy(true);
    try {
      if (mode === "signin") { const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pw }); if (error) throw error; }
      else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email: email.trim(), password: pw, options: { emailRedirectTo: redirectTo, data: { display_name: name.trim(), onboarding_completed: false } } }); if (error) throw error;
        if (data.user && data.user.identities?.length === 0) setNote({ kind: "err", text: "An account with this email already exists. Log in instead." });
        else if (!data.session) { setSentTo("signup"); setCool(30); setNote({ kind: "ok", text: `Confirmation email sent to ${email.trim()}. Open the link to finish, and we will show you around. It can take a minute, so check spam too.` }); }
      } else await sendLink();
    } catch (e: any) { if (/not confirmed/i.test(e?.message ?? "")) setSentTo("signup"); setNote({ kind: "err", text: friendly(e?.message ?? "Something went wrong.") }); } finally { setBusy(false); } };
  const resend = async () => { if (cool > 0 || !guard()) return; setBusy(true); try {
      if (sentTo === "signup") { const { error } = await sb.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: redirectTo } }); if (error) throw error; setCool(30); setNote({ kind: "ok", text: "Email sent again." }); } else await sendLink();
    } catch (e: any) { setNote({ kind: "err", text: friendly(e?.message ?? "Could not resend.") }); } finally { setBusy(false); } };
  const forgot = async () => { setNote(null); if (!EMAIL.test(email.trim())) { setErrs({ email: "Enter your email first." }); return; } if (!guard()) return; setBusy(true);
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/account` }); setBusy(false);
    setNote(error ? { kind: "err", text: friendly(error.message) } : { kind: "ok", text: "Password reset link sent. It opens your account page where you can set a new password." }); };

  const field = (id: string, label: string, el: ReactNode) => <div><label htmlFor={id} className="block font-bold text-sm mb-1">{label}</label>{el}{errs[id] && <p id={`${id}-e`} role="alert" className="mt-1 flex items-center gap-1 text-sm text-miss"><Icon name="missed" className="size-4" />{errs[id]}</p>}</div>;
  const inp = "field";
  const tab = (m: Mode, l: string) => <button role="tab" type="button" aria-selected={mode === m || (m === "signin" && mode === "link")} onClick={() => switchMode(m)} className={`btn flex-1 px-1 ${mode === m || (m === "signin" && mode === "link") ? "on" : ""}`}>{l}</button>;
  return <main className="page">
    <section><div className="flex min-h-24 items-center gap-4">{mode === "signup" ? <Buddy look={HOSTS.CC.look} size={96} name={HOSTS.CC.name} /> : <Character look={look} size={96} />}<h1 className="title max-[379px]:text-3xl">{mode === "signup" ? "Create your account" : "Welcome back"}</h1></div>
      <p className="mt-3 max-w-prose">{chosen ? `Your ${chosen} path is next. ` : ""}An account carries your levels, Almanac progress and notes to every device. It is free.</p></section>
    <section className="card p-5 space-y-5">
      <div role="tablist" aria-label="Account" className="flex gap-1">{tab("signin", "Log in")}{tab("signup", "Sign up")}</div>
      <form onSubmit={submit} noValidate className="space-y-3">
        {mode === "signup" && field("name", "Display name (optional)", <input id="name" className={inp} value={name} maxLength={60} autoComplete="nickname" onChange={e => setName(e.target.value)} />)}
        {field("email", "Email", <input id="email" type="email" className={inp} value={email} autoComplete="email" aria-invalid={!!errs.email} aria-describedby={errs.email ? "email-e" : undefined} onChange={e => { setEmail(e.target.value); setErrs({ ...errs, email: "" }); }} onBlur={() => { if (email && !EMAIL.test(email.trim())) setErrs({ ...errs, email: "Enter a valid email address." }); }} />)}
        {mode !== "link" && field("pw", "Password", <div className="flex gap-1"><input id="pw" type={show ? "text" : "password"} className={inp} value={pw} autoComplete={mode === "signup" ? "new-password" : "current-password"} aria-invalid={!!errs.pw} aria-describedby={errs.pw ? "pw-e" : undefined} onChange={e => { setPw(e.target.value); setErrs({ ...errs, pw: "" }); }} />
          <button type="button" className={"btn btn-small min-h-12"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>)}
        {mode === "signup" && field("pw2", "Confirm password", <input id="pw2" type={show ? "text" : "password"} className={inp} value={pw2} autoComplete="new-password" aria-invalid={!!errs.pw2} aria-describedby={errs.pw2 ? "pw2-e" : undefined} onChange={e => { setPw2(e.target.value); setErrs({ ...errs, pw2: "" }); }} />)}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? <Dots label={mode === "signin" ? "Signing you in" : mode === "signup" ? "Creating your account" : "Sending your link"} /> : mode === "signin" ? "Log in" : mode === "signup" ? "Sign up" : "Email me a link"}</button>
      </form>
      {mode === "signin" && <div className="flex flex-wrap gap-x-6">
        <button type="button" disabled={busy} className="link" onClick={forgot}>Forgot password?</button>
        <button type="button" className="link" onClick={() => switchMode("link")}>Email me a link instead</button></div>}
      {mode === "link" && <button type="button" className="link" onClick={() => switchMode("signin")}>Use a password instead</button>}
      {note && <Notice tone={note.kind === "err" ? "miss" : "ok"} alert={note.kind === "err"}>{note.text}</Notice>}
      {sentTo && <button type="button" disabled={cool > 0 || busy} className={"btn"} onClick={resend}>{cool > 0 ? `Resend in ${cool}s` : "Resend email"}</button>}
    </section></main>;
}
