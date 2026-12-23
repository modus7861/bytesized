import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useAvatar } from "../lib/prefs";
import { envOk, envProblem } from "../lib/env";
import Character from "./Character";
import { play } from "../lib/sound";
import Icon, { type IconName } from "./Icon";
import SoundToggle from "./SoundToggle";
import { Notice } from "./Status";
import SyncPill, { useSync } from "./SyncPill";

/** Navigation: a thumb-reach bar at the bottom on phones, a rail on the left from 768px. During an incident phones show only the incident. */
export default function Shell() {
  const { user, profile } = useAuth(); const sync = useSync(); const look = useAvatar(); const drill = useLocation().pathname === "/drill"; const staff = !!profile && profile.role !== "learner";
  const items: [string, string, IconName][] = [["/home", "Home", "home"], ["/menu", "Tracks", "tracks"], ["/discuss", "Notes", "notes"], user ? ["/account", "Account", "account"] : ["/login", "Log in", "account"]];
  if (staff) items.push(["/admin", "Studio", "studio"]);
  const waiting = useRef(false); // a quiet tick when work that was waiting reaches the account, never during an incident
  useEffect(() => { if (sync.pending) waiting.current = true; else if (waiting.current && sync.status === "idle" && sync.lastSync) { waiting.current = false; if (user && !drill) play("synced"); } }, [sync, user, drill]);
  const logo = <><img src="/icon.svg" alt="" width={28} height={28} /><span className="max-[379px]:sr-only">ByteSized</span></>;
  return <div className="min-h-dvh md:pl-60">
    <a href="#content" className="btn btn-primary fixed left-4 top-2 z-40 -translate-y-20 focus:translate-y-0">Skip to content</a>

    <aside aria-label="Sidebar" className="rail fixed inset-y-0 left-0 z-20 hidden w-60 flex-col gap-6 overflow-y-auto bg-rail p-4 text-on-rail md:flex">
      <Link to="/home" className="inline-flex min-h-12 items-center gap-2 px-3 font-display text-2xl font-bold">{logo}</Link>
      <nav aria-label="Main"><ul className="space-y-1">{items.map(([to, label, icon]) => <li key={to}><NavLink to={to} className="rail-link hover:bg-white/10 aria-[current=page]:bg-white/15">
        {({ isActive }) => <>{isActive && <span aria-hidden className="absolute inset-y-2 left-0 w-1 rounded-full bg-mangga" />}<Icon name={icon} />{label}</>}</NavLink></li>)}</ul></nav>
      <div className="mt-auto space-y-3"><SoundToggle words className="!justify-start !gap-3 px-3 font-bold" />{!drill && <div className="px-3"><SyncPill s={sync} guest={!user} /></div>}
        <Link to="/character" className="rail-link py-2 hover:bg-white/10"><Character look={look} size={40} /><span className="min-w-0"><span className="block truncate">{profile?.display_name || "Guest"}</span><span className="block text-sm font-normal">Edit character</span></span></Link></div></aside>

    {!drill && <><header className="border-b border-line bg-surface md:hidden"><div className="flex items-center justify-between gap-3 px-4 py-2">
        <Link to="/home" className="inline-flex min-h-11 min-w-11 items-center gap-2 font-display text-2xl font-bold">{logo}</Link><div className="flex items-center gap-1"><SyncPill s={sync} guest={!user} /><SoundToggle /></div></div></header>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="flex">{items.map(([to, label, icon]) => <li key={to} className="flex-1">
          <NavLink to={to} className="press group flex min-h-16 flex-col items-center justify-center gap-1 text-sm text-muted aria-[current=page]:font-bold aria-[current=page]:text-ink">
            <span className="rounded-full px-4 py-0.5 group-aria-[current=page]:bg-tint"><Icon name={icon} /></span>{label}</NavLink></li>)}</ul></nav></>}

    {!envOk && !drill && <div className="mx-auto max-w-3xl px-4 pt-4 md:px-10"><Notice tone="due" alert>{envProblem} Accounts and sync are off, but practice still works on this device.</Notice></div>}
    <div id="content" tabIndex={-1} className="outline-none"><Outlet /></div></div>;
}
