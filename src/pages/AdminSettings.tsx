import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { useOwnAccount } from "@bytesized/shared/app/overseer";
import { OVERSEER, when } from "@bytesized/shared/copy/words";
import { LookSettings } from "../components/Settings";
import { Notice } from "../components/Status";
import { Tag, Text } from "./Console";

/** All a super admin can set: who they are, their password, the look, and signing out. Nothing here is about studying. */
export default function AdminSettings() {
  const { user, ready, profile, leave } = useAuth(); const nav = useNavigate(); const a = useOwnAccount(); const [out, setOut] = useState(false); const signOut = async () => { setOut(true); await leave(); nav("/login", { replace: true }); };
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 border-b border-line py-2 last:border-0"><dt className="font-bold">{k}</dt><dd className="text-right [overflow-wrap:anywhere]">{v}</dd></div>;
  return <main className="page md:max-w-5xl"><div className="space-y-2"><h1 className="title">Settings</h1><p><Tag tone="s-info" icon="gate">Super admin</Tag></p><p className="max-w-prose">{OVERSEER}</p></div>{a.msg && <Notice key={a.msg.text} tone={a.msg.ok ? "ok" : "miss"} alert={!a.msg.ok}>{a.msg.text}</Notice>}{!user && <Notice tone="info" icon="offline">{ready ? "Your account could not be reached. Its details open again when you reconnect." : "Checking your account."}</Notice>}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">{user && <><section className="card space-y-4 p-5"><h2 className="heading">Profile</h2><dl>{row("Email", user.email ?? "Unknown")}{row("Role", "Super admin")}{row("Member since", when(profile?.created_at ?? user.created_at))}</dl><form className="space-y-3" onSubmit={e => void a.saveName(e)}><Text label="Display name" value={a.name} maxLength={60} set={a.setName} /><button disabled={a.busy === "name"} className="btn btn-primary action">{a.busy === "name" ? "Saving" : "Save"}</button></form></section>
      <section className="card space-y-4 p-5"><h2 className="heading">Change password</h2><form className="space-y-3" onSubmit={e => void a.savePassword(e)}><input type="email" autoComplete="username" value={user.email ?? ""} readOnly hidden /><Text label="New password" type="password" autoComplete="new-password" value={a.pw} set={a.setPw} /><Text label="Confirm new password" type="password" autoComplete="new-password" value={a.pw2} set={a.setPw2} /><button disabled={a.busy === "pw"} className="btn action">{a.busy === "pw" ? "Updating" : "Update password"}</button></form></section></>}
      <LookSettings plain /><section className="card space-y-4 p-5"><h2 className="heading">Sign out</h2><p className="text-sm">This ends the sign-in on this device only.</p><button disabled={out} className="btn action" onClick={() => void signOut()}>Sign out</button></section></div></main>;
}
