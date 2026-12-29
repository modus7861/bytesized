import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { entryFor, useAvatar } from "@bytesized/shared/app/prefs";
import { DEAD, useReset } from "@bytesized/shared/app/reset";
import { arrival } from "@bytesized/shared/app/supabase";
import { FORGOT } from "@bytesized/shared/doors";
import Character from "../components/Character";
import Icon from "../components/Icon";
import { Dots, ListSkeleton } from "../components/Skeleton";
import { Notice } from "../components/Status";

/** Where a reset link leads. Until a new password is set, no other page opens. */
export default function ResetPassword() {
  const [came] = useState(arrival.error); useEffect(() => { Object.assign(arrival, { fromEmail: false, recovery: false, error: "" }); }, []); const nav = useNavigate(); const look = useAvatar(); const { ready, member, user, admin } = useAuth(); const [show, setShow] = useState(false);
  const { view, pw, setPw, pw2, setPw2, step, code, setCode, errs, saving, note, save, others, signOutOthers, cancel } = useReset(false, came);
  const head = (title: string, mood: "proud" | "encouraging" | "focused") => <div className="flex min-h-24 items-center gap-4"><Character look={look} mood={mood} size={96} /><h1 className="title max-[379px]:text-3xl">{title}</h1></div>;
  if (view === "wait") return <main className="page"><ListSkeleton rows={2} label="Checking your link" /></main>;
  if (view === "dead") return <main className="page">{head("This link no longer works", "encouraging")}<Notice tone="miss" alert>{DEAD}</Notice><div className="flex flex-col gap-3 sm:flex-row"><Link className="btn btn-primary action" to={FORGOT}>Send a new link</Link><Link className="btn action" to={member ? "/home" : "/login"}>{member ? "Back to Home" : "Back to log in"}</Link></div></main>;
  if (view === "done") return <main className="page">{head("Password changed", "proud")}<Notice tone="ok">Use your new password from now on. You are still logged in here.</Notice>
    <section className="card space-y-4 p-5"><h2 className="heading">Sign out other devices?</h2><p className="text-sm">Do this if someone else may know your old password, or if you lost a device. You log in again there with the new one.</p>
      {others === "done" ? <Notice tone="ok">Your other devices are signed out. One that is open right now can take up to an hour to notice.</Notice> : <button className="btn action" disabled={others === "busy"} onClick={() => void signOutOthers()}>{others === "busy" ? <Dots label="Signing out" /> : "Sign out other devices"}</button>}{others === "failed" && <Notice tone="miss" alert>That did not go through. Check your connection and try again.</Notice>}</section>
    <button className="btn btn-primary action" onClick={() => nav(entryFor(member, ready, user, admin) ?? "/paths", { replace: true })}>Continue to ByteSized</button></main>;
  const box = (id: "pw" | "pw2", label: string, value: string, set: (v: string) => void) => <div><label htmlFor={id} className="mb-1 block text-sm font-bold">{label}</label><input id={id} type={show ? "text" : "password"} className="field" value={value} autoComplete="new-password" aria-invalid={!!errs[id]} aria-describedby={errs[id] ? `${id}-e` : undefined} onChange={e => set(e.target.value)} />{errs[id] && <p id={`${id}-e`} role="alert" className="mt-1 flex items-center gap-1 text-sm text-miss"><Icon name="missed" className="size-4" />{errs[id]}</p>}</div>;
  return <main className="page"><section>{head("Set a new password", "focused")}<p className="mt-3 max-w-prose">{user?.email ? `For ${user.email}. ` : ""}Use at least 8 characters. The app opens once it is saved.</p></section>
    <section className="card space-y-5 p-5"><form noValidate className="space-y-3" onSubmit={e => { e.preventDefault(); void save(); }}>{user?.email && <input type="email" autoComplete="username" value={user.email} readOnly hidden />}{box("pw", "New password", pw, setPw)}{box("pw2", "Confirm new password", pw2, setPw2)}{step && <div><label htmlFor="code" className="mb-1 block text-sm font-bold">Six-digit code</label><input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="field" value={code} aria-invalid={!!errs.code} aria-describedby={errs.code ? "code-e" : undefined} onChange={e => setCode(e.target.value)} />{errs.code && <p id="code-e" role="alert" className="mt-1 text-sm text-miss">{errs.code}</p>}</div>}
        <button type="button" className="btn btn-small" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide passwords" : "Show passwords"}</button><button disabled={saving} className="btn btn-primary w-full">{saving ? <Dots label="Saving your password" /> : "Save new password"}</button></form>
      {note && <Notice tone="miss" alert>{note.text}</Notice>}<button type="button" className="link" onClick={() => void cancel()}>Cancel and log out</button></section></main>;
}
