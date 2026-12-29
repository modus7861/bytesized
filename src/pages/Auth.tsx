import { type ReactNode, useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { arrival } from "@bytesized/shared/app/supabase";
import Buddy from "../components/Buddy";
import { Dots, ListSkeleton } from "../components/Skeleton";
import Character, { HOSTS } from "../components/Character";
import { entryFor, homeFor, useAvatar } from "@bytesized/shared/app/prefs";
import { intent, isFresh } from "@bytesized/shared/app/onboarding";
import { useAuthForm, type Mode } from "@bytesized/shared/app/authForm";
import { useAccess, useSettledSoon } from "@bytesized/shared/app/access";
import { carryEmail } from "@bytesized/shared/app/reset";
import { heldText } from "@bytesized/shared/copy/access";
import { INTRO } from "@bytesized/shared/copy/words";
import { FORGOT } from "@bytesized/shared/doors";
import { useAuth } from "@bytesized/shared/app/auth";
import Icon from "../components/Icon";
import { TRACKS } from "@bytesized/shared/copy/tracks";
import { Notice } from "../components/Status";

export default function Auth() {
  const { user, ready, member, admin } = useAuth(); const known = useSettledSoon(!!user); const access = useAccess(); const look = useAvatar(); const loc = useLocation(); const nav = useNavigate();
  const back = (loc.state as { from?: { pathname: string; search?: string } } | null)?.from; const [came] = useState({ ...arrival }); useEffect(() => { Object.assign(arrival, { fromEmail: false, recovery: false, error: "" }); }, []);
  const [link, setLink] = useState(false); const [show, setShow] = useState(false); const mode: Mode = loc.pathname === "/signup" ? "signup" : link ? "link" : "signin"; // the address decides, so Back and Forward work and nothing typed is lost
  const { email, setEmail, pw, setPw, pw2, setPw2, name, setName, errs, checkEmail, busy, note, sentTo, cool, clear, submit, resend, confirmed } = useAuthForm(mode, came.error);
  const asked = new URLSearchParams(back?.pathname === "/paths" ? back.search : "").get("cert") ?? intent(); const chosen = TRACKS.find(t => t.code === asked)?.name;
  if (ready && user && !known) return <main className="page"><ListSkeleton rows={2} label="Signing you in" /></main>;
  if (ready && user && !known) return <main className="page"><ListSkeleton rows={2} label="Signing you in" /></main>;
  if (ready && user) return <Navigate to={back && !admin && !isFresh(user) ? `${back.pathname}${back.search ?? ""}` : homeFor(user, admin)} replace />; // back to the page that asked, straight to study, or on to choosing a path
  if (!ready && (came.fromEmail || member && !entryFor(member, ready, user, admin))) return <main className="page"><ListSkeleton rows={2} label="Signing you in" /></main>;
  if (member && !came.fromEmail) return <Navigate to={entryFor(member, ready, user, admin) ?? "/paths"} replace />; // already logged in on this device, even if the server is out of reach

  const held = !member && (access.view === "login" || access.view === "terminated") ? heldText(access, false) : null; // the server ended this sign-in, so say why the log-in page is here
  const switchMode = (m: Mode) => { setLink(m === "link"); clear(); const to = m === "signup" ? "/signup" : "/login"; if (to !== loc.pathname) nav(to, { replace: true, state: loc.state }); };
  const field = (id: string, label: string, el: ReactNode) => <div><label htmlFor={id} className="block font-bold text-sm mb-1">{label}</label>{el}{errs[id] && <p id={`${id}-e`} role="alert" className="mt-1 flex items-center gap-1 text-sm text-miss"><Icon name="missed" className="size-4" />{errs[id]}</p>}</div>;
  const inp = "field";
  const tab = (m: Mode, l: string) => <button role="tab" type="button" aria-selected={mode === m || (m === "signin" && mode === "link")} onClick={() => switchMode(m)} className={`btn flex-1 px-1 ${mode === m || (m === "signin" && mode === "link") ? "on" : ""}`}>{l}</button>;
  return <main className="page">
    <section aria-label="ByteSized" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-5"><div className="flex items-end gap-1.5">{TRACKS.map(t => <Character key={t.code} look={HOSTS[t.code].look} size={48} />)}</div><p className="font-display text-2xl font-bold leading-tight">{INTRO.title}</p><p className="max-w-prose text-sm text-muted">{INTRO.text}</p></section>
    {held && <Notice tone="due" icon={held.icon}><b className="block">{held.title}</b>{held.text}</Notice>}
    <section><div className="flex min-h-[72px] items-center gap-4">{mode === "signup" ? <Buddy look={HOSTS.CC.look} size={72} name={HOSTS.CC.name} /> : <Character look={look} size={72} />}<h1 className="title max-[379px]:text-3xl">{mode === "signup" ? "Create your account" : "Welcome back"}</h1></div>
      {(chosen || mode === "signup") && <p className="mt-3 max-w-prose">{chosen ? `Your ${chosen} path is next. ` : ""}{mode === "signup" ? "An account carries your levels, Almanac progress and notes to every device. It is free." : ""}</p>}</section>
    <section className="card p-5 space-y-5">
      <div role="tablist" aria-label="Account" className="flex gap-1">{tab("signin", "Log in")}{tab("signup", "Sign up")}</div>
      <form onSubmit={e => { e.preventDefault(); void submit(); }} noValidate className="space-y-3">
        {mode === "signup" && field("name", "Display name (optional)", <input id="name" className={inp} value={name} maxLength={60} autoComplete="nickname" onChange={e => setName(e.target.value)} />)}
        {field("email", "Email", <input id="email" type="email" className={inp} value={email} autoComplete="email" aria-invalid={!!errs.email} aria-describedby={errs.email ? "email-e" : undefined} onChange={e => setEmail(e.target.value)} onBlur={checkEmail} />)}
        {mode !== "link" && field("pw", "Password", <div className="flex gap-1"><input id="pw" type={show ? "text" : "password"} className={inp} value={pw} autoComplete={mode === "signup" ? "new-password" : "current-password"} aria-invalid={!!errs.pw} aria-describedby={errs.pw ? "pw-e" : undefined} onChange={e => setPw(e.target.value)} />
          <button type="button" className={"btn btn-small min-h-12"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>)}
        {mode === "signup" && field("pw2", "Confirm password", <input id="pw2" type={show ? "text" : "password"} className={inp} value={pw2} autoComplete="new-password" aria-invalid={!!errs.pw2} aria-describedby={errs.pw2 ? "pw2-e" : undefined} onChange={e => setPw2(e.target.value)} />)}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? <Dots label={mode === "signin" ? "Signing you in" : mode === "signup" ? "Creating your account" : "Sending your link"} /> : mode === "signin" ? "Log in" : mode === "signup" ? "Sign up" : "Email me a link"}</button>
      </form>
      {mode === "signin" && <div className="flex flex-wrap gap-x-6">
        <Link to={FORGOT} className="link" onClick={() => carryEmail(email)}>Forgot password?</Link>
        <button type="button" className="link" onClick={() => switchMode("link")}>Email me a link instead</button></div>}
      {mode === "link" && <button type="button" className="link" onClick={() => switchMode("signin")}>Use a password instead</button>}
      {note && <Notice tone={note.kind === "err" ? "miss" : "ok"} alert={note.kind === "err"}>{note.text}</Notice>}
      {confirmed && <button type="button" disabled={busy} className="btn btn-primary" onClick={() => void confirmed()}>I tapped the link</button>}
      {sentTo && <button type="button" disabled={cool > 0 || busy} className={"btn"} onClick={resend}>{cool > 0 ? `Resend in ${cool}s` : "Resend email"}</button>}
    </section></main>;
}
