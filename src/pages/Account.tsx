import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearUserData, discardFailed, flush, syncAll } from "../lib/bytesizedDb";
import { sb } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { eraseDevice, repairApp } from "../lib/reset";
import TelemetryChoice from "../components/TelemetryChoice";
import SyncPill, { STAGES, useSync } from "../components/SyncPill";
import { Notice } from "../components/Status";
import { Link } from "react-router-dom";
import type { Stage } from "../../shared/srs";
import Character from "../components/Character";
import Icon, { type IconName } from "../components/Icon";
import { StatsSkeleton } from "../components/Skeleton";
import { TRACKS } from "../data/tracks";
import { forgetPrefs, useAvatar } from "../lib/prefs";
import SoundToggle from "../components/SoundToggle";
import { useCatalog } from "../lib/useCatalog";

const fmt = (ms?: number | string | null) => { if (!ms) return "Unknown"; const d = new Date(typeof ms === "number" ? ms : ms); return isNaN(+d) ? "Unknown" : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }); };

export default function Account() {
  const nav = useNavigate(); const { user, session, profile, refreshProfile } = useAuth(); const sync = useSync(); const cat = useCatalog(); const look = useAvatar();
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
  const signOut = async (wipe: boolean) => { setBusy("out"); await flush(true); if (wipe) { await clearUserData().catch(() => {}); forgetPrefs(); } await sb.auth.signOut({ scope: "local" }); nav("/", { replace: true }); };
  const deleteAccount = async () => { setBusy("del"); const { error } = await sb.rpc("delete_my_account"); setBusy(""); if (error) return say("err", error.message);
    await clearUserData().catch(() => {}); forgetPrefs(); await sb.auth.signOut({ scope: "local" }); nav("/", { replace: true }); };
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-2 border-b border-line last:border-0"><dt className="font-bold">{k}</dt><dd className="text-right [overflow-wrap:anywhere]">{v}</dd></div>;
  const card = "card p-5 space-y-4";
  const sum = (k: Stage) => TRACKS.reduce((n, t) => n + cat.stats[t.code][k], 0); const soon = sum("due") + sum("missed");
  const stat = (n: number, label: string, icon: IconName, tone: string) => <li className="card p-4"><span className="flex items-center gap-2 font-display text-3xl font-bold"><span className={`grid size-7 place-items-center rounded-full ${tone}`}><Icon name={icon} className="size-4" /></span>{n}</span><span className="text-sm text-muted">{label}</span></li>;
  const step = sync.stage && sync.status !== "offline" ? STAGES[sync.stage] : "";
  return <main className="page md:max-w-5xl">
    <div className="flex items-center gap-4"><Character look={look} size={96} /><div className="min-w-0"><h1 className="title">Account</h1><Link className="link" to="/character">Edit your character</Link></div></div>
    {role !== "learner" && <Link className="btn action" to="/admin">Open the Content Studio</Link>}
    {msg && <Notice tone={msg.k === "err" ? "miss" : "ok"} alert={msg.k === "err"}>{msg.t}</Notice>}
    <section aria-label="Your progress">{!cat.ready ? <StatsSkeleton /> : <ul className="grid grid-cols-3 gap-3">{stat(sum("learning"), "Learning", "learning", "bg-primary text-on-primary")}{stat(sum("mastered"), "Mastered", "mastered", "bg-kalamansi text-on-fill")}{stat(soon, "To revisit", "due", "bg-mangga text-on-fill")}</ul>}</section>
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
    <section className={card}><div className="flex items-center gap-3 flex-wrap"><h2 className="heading flex-1">Profile</h2><span className="text-sm font-bold text-muted">{role}</span></div>
      <dl>{row("Email", user.email ?? "Unknown")}{row("Email confirmed", user.email_confirmed_at ? fmt(user.email_confirmed_at) : "Not yet")}{row("Sign-in method", String(user.app_metadata?.provider ?? "email"))}{row("Session expires", fmt(session?.expires_at ? session.expires_at * 1000 : null))}{row("Member since", fmt(profile?.created_at ?? user.created_at))}</dl>
      <form onSubmit={saveName} className="space-y-3"><div><label htmlFor="dn" className="mb-1 block text-sm font-bold">Display name</label>
        <input id="dn" className="field" value={name} maxLength={60} onChange={e => setName(e.target.value)} /></div>
        <button disabled={busy === "name"} className="btn btn-primary action">{busy === "name" ? "Saving" : "Save"}</button></form></section>
    <section className={card}><h2 className="heading">Sync</h2><div className="flex flex-wrap items-center gap-3"><SyncPill s={sync} /><span role="status" className="text-sm text-muted">{step}</span></div>
      <dl>{row("Waiting to upload", String(sync.pending))}{row("Last sync", fmt(sync.lastSync))}{sync.error ? row("Last error", sync.error) : null}{sync.failed ? row("Refused by the server", String(sync.failed)) : null}</dl>
      <button disabled={busy === "sync"} onClick={syncNow} className="btn action">{busy === "sync" ? "Syncing" : "Sync now"}</button>
      {sync.failed > 0 && <button className="link text-miss" onClick={() => void discardFailed()}>Discard refused changes</button>}</section>
    <section className={card}><h2 className="heading">Change password</h2>
      <form onSubmit={changePw} className="space-y-3"><div><label htmlFor="p1" className="mb-1 block text-sm font-bold">New password</label><input id="p1" type="password" autoComplete="new-password" className="field" value={pw} onChange={e => setPw(e.target.value)} /></div>
        <div><label htmlFor="p2" className="mb-1 block text-sm font-bold">Confirm new password</label><input id="p2" type="password" autoComplete="new-password" className="field" value={pw2} onChange={e => setPw2(e.target.value)} /></div>
        <button disabled={busy === "pw"} className="btn action">{busy === "pw" ? "Updating" : "Update password"}</button></form></section>
    <div className="space-y-6"><section className={card}><h2 className="heading">Sound</h2><p className="text-sm">Short cues for answers, reviews and sync. Off by default if your device asks for less motion.</p><SoundToggle words className="border border-edge px-4 font-bold" /></section>
      <TelemetryChoice />
      <section className={card}><h2 className="heading">App trouble?</h2><p className="text-sm">Repair reloads fresh app files and keeps your progress.</p><button className="btn action" onClick={repairApp}>Repair app</button></section>
      <section className={card}><h2 className="heading">Sign out</h2><p className="text-sm">Unsynced changes are uploaded first when you are online.</p>
        <button disabled={busy === "out"} className="btn action" onClick={() => signOut(false)}>Sign out</button></section></div></div>

    {/* Anything that removes data lives here, away from the everyday buttons, and asks again before it acts. */}
    <section aria-labelledby="remove" className="mt-10 space-y-4 border-t border-line pt-8"><h2 id="remove" className="heading">Remove data</h2>
      <ul className="card divide-y divide-line">
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Shared device</b>Uploads your changes, signs you out and removes your data from this device.</p>
          <button disabled={busy === "out"} className="btn action mt-3 shrink-0 md:mt-0" onClick={() => signOut(true)}>Sign out and clear</button></div></li>
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Erase this device</b>Removes saved progress, notes and anything not yet uploaded.</p>
          {confirm !== "cache" && <button className="btn btn-danger action mt-3 shrink-0 md:mt-0" onClick={() => setConfirm("cache")}>Erase this device</button>}</div>
          {confirm === "cache" && <Confirm text={`${sync.pending ? `${sync.pending} changes have not synced and will be lost. ` : ""}Erase everything on this device?`} yes="Yes, erase and reload" onYes={eraseDevice} onNo={() => setConfirm("")} />}</li>
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Delete account</b>Permanently deletes your account, progress, notes, posts and shared results from the server and this device.</p>
          {confirm !== "delete" && <button className="btn btn-danger action mt-3 shrink-0 md:mt-0" onClick={() => setConfirm("delete")}>Delete my account</button>}</div>
          {confirm === "delete" && <Confirm text={`This cannot be undone. Delete ${user.email}?`} yes="Yes, delete my account" busy={busy === "del"} onYes={deleteAccount} onNo={() => setConfirm("")} />}</li></ul></section>
  </main>;
}

/** Cancel comes first and gets focus, so a stray tap or Enter never deletes anything. */
function Confirm({ text, yes, busy, onYes, onNo }: { text: string; yes: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return <div className="motion-reveal space-y-3"><p role="alert" className="flex items-start gap-2 font-bold text-miss"><Icon name="flag" className="size-6" />{text}</p>
    <div className="flex flex-col gap-3 md:flex-row"><button autoFocus className="btn action" onClick={onNo}>Cancel</button><button disabled={busy} className="btn btn-danger action" onClick={onYes}>{yes}</button></div></div>;
}
