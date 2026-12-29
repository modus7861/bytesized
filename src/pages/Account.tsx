import { termsMet, termStrength } from "@bytesized/shared/campaign";
import { label } from "@bytesized/shared/text";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { clearUserData, discardFailed, flush, syncAll } from "@bytesized/shared/app/bytesizedDb";
import { sb } from "@bytesized/shared/app/supabase";
import { useAuth } from "@bytesized/shared/app/auth";
import { eraseDevice, repairApp } from "../lib/reset";
import { OVERSIGHT } from "@bytesized/shared/copy/access";
import TelemetryChoice from "../components/TelemetryChoice";
import ShareProgress from "../components/ShareProgress";
import SyncPill, { useSync } from "../components/SyncPill";
import { Notice } from "../components/Status";
import { Link } from "react-router-dom";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { ROLE, SETTINGS, settingsTab, type SettingsTab, STAGES, when } from "@bytesized/shared/copy/words";
import Character from "../components/Character";
import Icon, { type IconName } from "../components/Icon";
import { StatsSkeleton, AvatarWait } from "../components/Skeleton";
import { useOnboarded } from "@bytesized/shared/app/onboarding";
import { startTour } from "@bytesized/shared/app/tour";
import { forgetPrefs, useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { play } from "../lib/sound";
import { useStudy } from "@bytesized/shared/app/study";
import { CardForm } from "./Squad";
import { LookSettings, SoundSettings } from "../components/Settings";
import ChangePath from "../components/ChangePath";
import StreakCard from "../components/Streak";
import { streakOf } from "@bytesized/shared/streak";


export default function Account() {
  const nav = useNavigate(); const [params, setParams] = useSearchParams(); const tab = settingsTab(params.get("tab")); const run = streakOf(useStudy().days); const { user, member, id, session, profile, refreshProfile, leave, ready } = useAuth(); const toured = useOnboarded(id); const sync = useSync(); const st = useStudy(); const look = useAvatar(); const path = usePath();
  const [name, setName] = useState(profile?.display_name ?? ""); const [msg, setMsg] = useState<{ k: "ok" | "err"; t: string } | null>(null);
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [busy, setBusy] = useState(""); const [confirm, setConfirm] = useState("");
  useEffect(() => { if (profile) setName(profile.display_name ?? ""); }, [profile]); // the profile can arrive after this page opens
  const pick = (k: SettingsTab) => setParams(k === "account" ? {} : { tab: k }, { replace: true });
  const levels = Object.values(st.tracks).reduce((n, t) => n + t.cleared, 0); const strong = Object.values(st.tracks).reduce((n, t) => n + termsMet(t).filter(id => termStrength(t, id) === "strong").length, 0);
  const stat = (n: number, label: string, icon: IconName, tone: string) => <li className="card p-4"><span className="flex items-center gap-2 font-display text-3xl font-bold"><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}><Icon name={icon} className="size-5" /></span>{n}</span><span className="text-sm text-muted">{label}</span></li>;
  const head = <><div className="flex items-center gap-4"><Character look={look} size={72} /><div className="min-w-0"><h1 className="title">Account</h1>{toured && <p className="badge s-ok mt-1"><Icon name="mastered" className="size-4" />Explorer</p>}</div></div>
    <div role="tablist" aria-label="Settings" className="grid grid-cols-3 gap-2 lg:grid-cols-6" onKeyDown={e => { const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!step) return; const i = SETTINGS.findIndex(([k]) => k === tab); const to = SETTINGS[(i + step + SETTINGS.length) % SETTINGS.length][0]; pick(to); document.getElementById(`tab-${to}`)?.focus(); }}>{SETTINGS.map(([k, l, icon]) => <button key={k} id={`tab-${k}`} type="button" role="tab" aria-selected={k === tab} aria-controls="panel" tabIndex={k === tab ? 0 : -1} onClick={() => { play("tap"); pick(k); }} className={`btn min-h-14 flex-col !gap-0.5 !px-1 py-1.5 text-sm leading-tight ${k === tab ? "on" : ""}`}><Icon name={icon} className="size-5" />{l}</button>)}</div></>;
  const mine = <><section aria-label="Your progress">{!st.ready ? <StatsSkeleton /> : <ul className="stagger grid grid-cols-3 gap-3">{stat(levels, "Levels cleared", "gate", "bg-signal text-on-fill")}{stat(strong, "Strong terms", "mastered", "bg-phosphor text-on-fill")}{stat(run.now, run.now === 1 ? "Day streak" : "Days in a row", "flame", "bg-amber text-on-fill")}</ul>}</section><section aria-labelledby="path" className="card space-y-3 p-5"><h2 id="path" className="heading">Path</h2><p className="text-sm">{path ? `${nameOf(path)} is active, with ${st.tracks[path]?.cleared ?? 0} of ${st.campaigns[path].total} levels cleared.` : "No path is active."}</p><div className="flex flex-col gap-3 sm:flex-row"><ChangePath className="btn action !min-w-0" />{path && <ShareProgress cert={path} className="btn action !min-w-0" />}</div></section><StreakCard /></>;
  const tour = <section className="card space-y-3 p-5"><h2 className="heading">Help</h2><p className="text-sm">Your character walks you through the app again. It takes about two minutes and changes nothing.</p><button className="btn action" onClick={() => { play("ready"); startTour(); nav("/home"); }}>Replay tour</button></section>;
  const signOut = async (wipe: boolean, to = "/") => { setBusy("out"); await flush(true).catch(() => {}); if (wipe) { await clearUserData().catch(() => {}); forgetPrefs(); } await leave(); nav(to, { replace: true }); };
  const trouble = <section className="card space-y-4 p-5"><h2 className="heading">App trouble?</h2><p className="text-sm">Repair reloads fresh app files and keeps your progress.</p><button className="btn action" onClick={repairApp}>Repair app</button></section>;
  const exit = <section className="card space-y-4 p-5"><h2 className="heading">Sign out</h2><p className="text-sm">Unsynced changes are uploaded first when you are online. Your progress stays on this device.</p><div className="flex flex-col gap-3 sm:flex-row"><button disabled={busy === "out"} className="btn action !min-w-0" onClick={() => signOut(false, "/login")}>Switch account</button><button disabled={busy === "out"} className="btn action !min-w-0" onClick={() => signOut(false)}>Sign out</button></div></section>;
  const about = <>{tour}{trouble}</>; const own = <section className="card space-y-3 p-5"><h2 className="heading">Character</h2><p className="text-sm">Change who studies with you, its color and what it wears.</p><Link className="btn action" to="/character">Edit your character</Link></section>;
  const offline = <section className="card space-y-3 p-5"><h2 className="heading">Offline</h2><p className="text-sm">Every lesson, term and question is kept on this device once the app has loaded, and so is your progress.</p></section>;
  const page = (panels: Partial<Record<SettingsTab, ReactNode>>, top?: ReactNode) => <main className="page md:max-w-5xl">{head}{top}<div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="motion-page grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">{panels[tab]}</div></main>;
  // Logged in, but the server is out of reach. Studying goes on, and so does signing out.
  const oversight = <section className="card space-y-3 p-5"><h2 className="heading">What administrators can see</h2><p className="text-sm">{OVERSIGHT}</p></section>;
  if (!user && member) return page({ account: <>{mine}{exit}</>, offline, sound: <SoundSettings />, look: <><LookSettings />{own}</>, privacy: <><TelemetryChoice />{oversight}</>, about }, <Notice tone="info" icon="offline">{ready ? "Your account could not be reached. Everything you do is saved here and joins it when you reconnect." : "Checking your account. Everything you do is saved here meanwhile."}</Notice>);
  // Guests get the same settings, with an invitation where the account would be.
  if (!user) return page({ account: <><section className="card space-y-3 p-5"><h2 className="heading">Keep your progress</h2><p>You are looking around as a guest, so anything you do lives on this device. A free account carries it to every device.</p><div className="flex flex-col gap-3 md:flex-row"><Link className="btn btn-primary action" to="/signup">Sign up</Link><Link className="btn action" to="/login" state={{ from: { pathname: "/account" } }}>Log in</Link></div></section>{mine}</>, offline, sound: <SoundSettings />, look: <><LookSettings />{own}</>, privacy: <section className="card space-y-3 p-5"><h2 className="heading">Privacy</h2><p className="text-sm">Nothing you do as a guest leaves this device. Leaderboards, cheers and shared results are choices that open with an account.</p></section>, about });
  const role = profile?.role ?? "learner";
  const say = (k: "ok" | "err", t: string) => setMsg({ k, t });
  const saveName = async (e: FormEvent) => { e.preventDefault(); setBusy("name");
    const { error } = await sb.from("profiles").update({ display_name: name.trim().slice(0, 60) || null }).eq("id", user.id); setBusy("");
    if (error) return say("err", "That did not save. Check your connection and try again."); await refreshProfile(); say("ok", "Display name saved."); };
  const syncNow = async () => { setBusy("sync"); await syncAll(true); setBusy(""); };
  const changePw = async (e: FormEvent) => { e.preventDefault(); if (pw.length < 8) return say("err", "Use at least 8 characters."); if (pw !== pw2) return say("err", "Passwords do not match.");
    setBusy("pw"); const { error } = await sb.auth.updateUser({ password: pw }); setBusy(""); if (error) return say("err", "That did not save. Check your connection and try again."); setPw(""); setPw2(""); say("ok", "Password updated."); };
  const deleteAccount = async () => { setBusy("del"); const { error } = await sb.rpc("delete_my_account"); setBusy(""); if (error) return say("err", "That did not save. Check your connection and try again.");
    await clearUserData().catch(() => {}); forgetPrefs(); await leave(); nav("/", { replace: true }); };
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-2 border-b border-line last:border-0"><dt className="font-bold">{k}</dt><dd className="text-right [overflow-wrap:anywhere]">{v}</dd></div>;
  const card = "card p-5 space-y-4";
  const step = sync.stage && sync.status !== "offline" ? STAGES[sync.stage] : "";
  const changePassword = <section className={card}><h2 className="heading">Change password</h2>
      <form onSubmit={changePw} className="space-y-3"><div><label htmlFor="p1" className="mb-1 block text-sm font-bold">New password</label><input id="p1" type="password" autoComplete="new-password" className="field" value={pw} onChange={e => setPw(e.target.value)} /></div>
        <div><label htmlFor="p2" className="mb-1 block text-sm font-bold">Confirm new password</label><input id="p2" type="password" autoComplete="new-password" className="field" value={pw2} onChange={e => setPw2(e.target.value)} /></div>
        <button disabled={busy === "pw"} className="btn action">{busy === "pw" ? "Updating" : "Update password"}</button></form></section>;
  /** Anything that removes data comes last, away from the everyday buttons, and asks again before it acts. */
  const remove = <section aria-labelledby="remove" className="mt-4 space-y-4 border-t border-line pt-8 lg:col-span-2"><h2 id="remove" className="heading">Remove data</h2>
      <ul className="card divide-y divide-line">
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Shared device</b>Uploads your changes, signs you out and removes your data from this device.</p>
          <button disabled={busy === "out"} className="btn action mt-3 shrink-0 md:mt-0" onClick={() => signOut(true)}>Sign out and clear</button></div></li>
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Erase this device</b>Removes saved progress, notes and anything not yet uploaded.</p>
          {confirm !== "cache" && <button className="btn btn-danger action mt-3 shrink-0 md:mt-0" onClick={() => setConfirm("cache")}>Erase this device</button>}</div>
          {confirm === "cache" && <Confirm text={`${sync.pending ? `${sync.pending} changes have not synced and will be lost. ` : ""}Erase everything on this device?`} yes="Yes, erase and reload" onYes={eraseDevice} onNo={() => setConfirm("")} />}</li>
        <li className="space-y-3 p-5"><div className="md:flex md:items-center md:justify-between md:gap-6"><p className="text-sm"><b className="block text-base">Delete account</b>Permanently deletes your account, progress, notes, posts, handle, cheers and shared results from the server and this device.</p>
          {confirm !== "delete" && <button className="btn btn-danger action mt-3 shrink-0 md:mt-0" onClick={() => setConfirm("delete")}>Delete my account</button>}</div>
          {confirm === "delete" && <Confirm text={`This cannot be undone. Delete ${user.email}?`} yes="Yes, delete my account" busy={busy === "del"} onYes={deleteAccount} onNo={() => setConfirm("")} />}</li></ul></section>;
  return page({ account: <>{mine}<section className={card}><div className="flex items-center gap-3 flex-wrap"><h2 className="heading flex-1">Profile</h2><span className="text-sm font-bold text-muted">{ROLE[role]}</span></div>
      <dl>{row("Email", user.email ?? "Unknown")}{row("Email confirmed", user.email_confirmed_at ? when(user.email_confirmed_at) : "Not yet")}{row("Sign-in method", label(user.app_metadata?.provider ?? "email"))}{row("Session expires", when(session?.expires_at ? session.expires_at * 1000 : null))}{row("Member since", when(profile?.created_at ?? user.created_at))}</dl>
      <form onSubmit={saveName} className="space-y-3"><div><label htmlFor="dn" className="mb-1 block text-sm font-bold">Display name</label><p className="mb-2 text-sm text-muted">Only you see this. Other learners see your handle.</p>
        <input id="dn" className="field" value={name} maxLength={60} onChange={e => setName(e.target.value)} /></div>
        <button disabled={busy === "name"} className="btn btn-primary action">{busy === "name" ? "Saving" : "Save"}</button></form></section>{changePassword}{exit}{remove}</>, offline: <><section className={card}><h2 className="heading">Sync</h2><div className="flex flex-wrap items-center gap-3"><SyncPill s={sync} /><span role="status" className="flex-1 text-sm text-muted">{step}</span><span className="size-14">{sync.status === "syncing" && <AvatarWait size={56} />}</span></div>
      <dl>{row("Waiting to upload", String(sync.pending))}{row("Last sync", when(sync.lastSync))}{sync.failed ? row("Could not be saved", String(sync.failed)) : null}</dl>
      {sync.status === "error" && <p className="text-sm text-muted">The last sync did not finish. Everything is saved here and will be sent again.</p>}{!!sync.held && <p className="text-sm text-muted">Some of your work, such as activities you have not finished, is saved on this device. It joins your account after the next server update, with nothing for you to do.</p>}
      <button disabled={busy === "sync"} onClick={syncNow} className="btn action">{busy === "sync" ? "Syncing" : "Sync now"}</button>
      {sync.failed > 0 && <button className="link text-miss" onClick={() => void discardFailed()}>Clear them</button>}</section>{offline}</>, sound: <SoundSettings />, look: <><LookSettings />{own}</>, privacy: <><CardForm tell={r => say(r.ok ? "ok" : "err", r.text)} /><TelemetryChoice />{oversight}</>, about },
    <>{role !== "learner" && <Link className="btn action" to="/admin">Open the Content Studio</Link>}{msg && <Notice tone={msg.k === "err" ? "miss" : "ok"} alert={msg.k === "err"}>{msg.t}</Notice>}</>);
}

/** Cancel comes first and gets focus, so a stray tap or Enter never deletes anything. */
function Confirm({ text, yes, busy, onYes, onNo }: { text: string; yes: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return <div className="motion-reveal space-y-3"><p role="alert" className="flex items-start gap-2 font-bold text-miss"><Icon name="flag" className="size-6" />{text}</p>
    <div className="flex flex-col gap-3 md:flex-row"><button autoFocus className="btn action" onClick={onNo}>Cancel</button><button disabled={busy} className="btn btn-danger action" onClick={onYes}>{yes}</button></div></div>;
}
