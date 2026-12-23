import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearUserData, discardFailed, flush, syncAll } from "../lib/bytesizedDb";
import { sb } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { eraseDevice, repairApp } from "../lib/reset";
import TelemetryChoice from "../components/TelemetryChoice";
import SyncPill, { useSync } from "../components/SyncPill";
import { btn } from "../data/tracks";

const fmt = (ms?: number | string | null) => { if (!ms) return "Unknown"; const d = new Date(typeof ms === "number" ? ms : ms); return isNaN(+d) ? "Unknown" : d.toLocaleString(); };

export default function Account() {
  const nav = useNavigate(); const { user, session, profile, refreshProfile } = useAuth(); const sync = useSync();
  const [name, setName] = useState(profile?.display_name ?? ""); const [msg, setMsg] = useState<{ k: "ok" | "err"; t: string } | null>(null);
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [busy, setBusy] = useState(""); const [confirm, setConfirm] = useState("");
  useEffect(() => { if (profile) setName(profile.display_name ?? ""); }, [profile]); // the profile can arrive after this page opens
  if (!user) return null; // RequireAuth guards this route
  const role = profile?.role ?? "learner";
  const say = (k: "ok" | "err", t: string) => setMsg({ k, t });
  const saveName = async (e: FormEvent) => { e.preventDefault(); setBusy("name");
    const { error } = await sb.from("profiles").update({ display_name: name.trim().slice(0, 60) || null }).eq("id", user.id); setBusy("");
    if (error) return say("err", error.message); await refreshProfile(); say("ok", "Display name saved."); };
  const syncNow = async () => { setBusy("sync"); await syncAll(true); setBusy(""); };
  const changePw = async (e: FormEvent) => { e.preventDefault(); if (pw.length < 8) return say("err", "Use at least 8 characters."); if (pw !== pw2) return say("err", "Passwords do not match.");
    setBusy("pw"); const { error } = await sb.auth.updateUser({ password: pw }); setBusy(""); if (error) return say("err", error.message); setPw(""); setPw2(""); say("ok", "Password updated."); };
  const signOut = async (wipe: boolean) => { setBusy("out"); await flush(true); if (wipe) await clearUserData().catch(() => {}); await sb.auth.signOut({ scope: "local" }); nav("/", { replace: true }); };
  const deleteAccount = async () => { setBusy("del"); const { error } = await sb.rpc("delete_my_account"); setBusy(""); if (error) return say("err", error.message);
    await clearUserData().catch(() => {}); await sb.auth.signOut({ scope: "local" }); nav("/", { replace: true }); };
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-2 border-b border-line"><dt className="font-bold">{k}</dt><dd className="text-right break-all">{v}</dd></div>;
  const card = "card p-4 space-y-3 rise";
  const inp = "field";
  return <main className="page">
    <h1 className="title">Account</h1>
    {msg && <p role={msg.k === "err" ? "alert" : "status"} className={`notice p-3 ${msg.k === "err" ? "notice-bad" : "notice-ok"}`}>{msg.t}</p>}
    <section className={card}><div className="flex items-center gap-3 flex-wrap"><h2 className="heading flex-1">Profile</h2><span className={"text-sm font-bold text-muted"}>{role}</span></div>
      <dl>{row("Email", user.email ?? "Unknown")}{row("Email confirmed", user.email_confirmed_at ? fmt(user.email_confirmed_at) : "Not yet")}{row("Sign-in method", String(user.app_metadata?.provider ?? "email"))}{row("Session expires", fmt(session?.expires_at ? session.expires_at * 1000 : null))}{row("Member since", fmt(profile?.created_at ?? user.created_at))}</dl>
      <form onSubmit={saveName} className="flex gap-2 items-end flex-wrap"><div className="flex-1 min-w-48"><label htmlFor="dn" className="block font-bold text-sm mb-1">Display name</label>
        <input id="dn" className={inp} value={name} maxLength={60} onChange={e => setName(e.target.value)} /></div>
        <button disabled={busy === "name"} className={`${btn} btn-primary disabled:opacity-60`}>{busy === "name" ? "Saving" : "Save"}</button></form></section>
    <section className={card}><h2 className="heading">Sync</h2><SyncPill s={sync} />
      <dl>{row("Waiting to upload", String(sync.pending))}{row("Last sync", fmt(sync.lastSync))}{sync.error ? row("Last error", sync.error) : null}{sync.failed ? row("Refused by the server", String(sync.failed)) : null}</dl>
      {sync.failed > 0 && <button className={`${btn}`} onClick={() => void discardFailed()}>Discard refused changes</button>}
      <button disabled={busy === "sync"} onClick={syncNow} className={`${btn} disabled:opacity-60`}>{busy === "sync" ? "Syncing" : "Sync now"}</button></section>
    <section className={card}><h2 className="heading">Change password</h2>
      <form onSubmit={changePw} className="space-y-2"><label htmlFor="p1" className="block font-bold text-sm">New password</label><input id="p1" type="password" autoComplete="new-password" className={inp} value={pw} onChange={e => setPw(e.target.value)} />
        <label htmlFor="p2" className="block font-bold text-sm">Confirm new password</label><input id="p2" type="password" autoComplete="new-password" className={inp} value={pw2} onChange={e => setPw2(e.target.value)} />
        <button disabled={busy === "pw"} className={`${btn} disabled:opacity-60`}>{busy === "pw" ? "Updating" : "Update password"}</button></form></section>
    <section className={card}><h2 className="heading">This device</h2>
      <p className="text-sm">If the app misbehaves, repair it first: that reloads fresh app files and keeps your progress. Erasing also removes saved progress, notes and anything not yet uploaded.</p>
      {confirm === "cache" ? <div className="space-y-2"><p role="alert" className="font-bold">{sync.pending ? `${sync.pending} changes have not synced and will be lost. ` : ""}Erase everything on this device?</p>
        <div className="flex gap-2"><button className={`${btn} btn-danger`} onClick={eraseDevice}>Yes, erase and reload</button><button className={`${btn}`} onClick={() => setConfirm("")}>Cancel</button></div></div>
        : <div className="flex gap-2 flex-wrap"><button className={`${btn}`} onClick={repairApp}>Repair app</button><button className={`${btn}`} onClick={() => setConfirm("cache")}>Erase this device</button></div>}</section>
    <section className={card}><h2 className="heading">Sign out</h2>
      <p className="text-sm">Unsynced changes are uploaded first when you are online. On a shared device, also remove your data from it.</p>
      <div className="flex gap-2 flex-wrap"><button disabled={busy === "out"} className={`${btn} btn-primary disabled:opacity-60`} onClick={() => signOut(false)}>Sign out</button>
        <button disabled={busy === "out"} className={`${btn} disabled:opacity-60`} onClick={() => signOut(true)}>Sign out and clear my data here</button></div>
    </section>
    <TelemetryChoice />
    <section className={card}><h2 className="heading">Delete account</h2>
      <p className="text-sm">Permanently deletes your account, progress, notes, posts and shared results from the server and this device.</p>
      {confirm === "delete" ? <div className="space-y-2"><p role="alert" className="font-bold">This cannot be undone. Delete {user.email}?</p>
        <div className="flex gap-2 flex-wrap"><button disabled={busy === "del"} className={`${btn} btn-danger disabled:opacity-60`} onClick={deleteAccount}>Yes, delete my account</button><button className={`${btn}`} onClick={() => setConfirm("")}>Cancel</button></div></div>
        : <button className={`${btn}`} onClick={() => setConfirm("delete")}>Delete my account</button>}</section>
  </main>;
}
