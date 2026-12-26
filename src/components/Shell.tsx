import { Suspense, useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { envOk } from "@bytesized/shared/app/env";
import Character from "./Character";
import { play } from "../lib/sound";
import Icon, { type IconName } from "./Icon";
import RouteWait from "./RouteWait";
import SoundToggle from "./SoundToggle";
import { Notice } from "./Status";
import SyncPill, { useSync } from "./SyncPill";

/** Navigation: a thumb-reach bar at the bottom on phones, a rail on the left from 768px. During practice, phones show only the question. */
export default function Shell() {
  const { user, member, name, profile } = useAuth(); const sync = useSync(); const look = useAvatar(); const { pathname } = useLocation(); const busy = pathname === "/play"; const staff = !!profile && profile.role !== "learner";
  const items: [string, string, IconName][] = [["/home", "Home", "home"], ["/map", "Map", "map"], ["/recall", "Recall", "cards"], ["/almanac", "Almanac", "book"], ["/squad", "Squad", "squad"], ["/account", "Account", "account"]];
  const waiting = useRef(false); // a quiet tick when work that was waiting reaches the account, never during practice
  useEffect(() => { if (sync.pending) waiting.current = true; else if (waiting.current && sync.status === "idle" && sync.lastSync) { waiting.current = false; if (user && !busy) play("synced"); } }, [sync, user, busy]);
  const logo = <><img src="/icon.svg" alt="" width={32} height={32} /><span>ByteSized</span></>; const active = (to: string) => to === "/map" && pathname.startsWith("/lesson");
  return <div className={`min-h-dvh md:pl-60 ${busy ? "" : "tabs"}`}>
    <a href="#content" className="btn btn-primary fixed left-4 top-2 z-40 -translate-y-20 focus:translate-y-0">Skip to content</a>

    <aside aria-label="Sidebar" className="rail vt-rail fixed inset-y-0 left-0 z-20 hidden w-60 flex-col gap-6 overflow-y-auto border-r border-line bg-rail p-4 text-on-rail md:flex">
      <Link to="/home" className="inline-flex min-h-12 items-center gap-2 px-2 font-display text-2xl font-bold">{logo}</Link>
      <nav aria-label="Main"><ul className="space-y-1">{[...items, ...(staff ? [["/admin", "Content Studio", "studio"] as [string, string, IconName]] : [])].map(([to, label, icon]) => <li key={to}><NavLink to={to} onClick={() => play("page")} className={({ isActive }) => `rail-link hover:bg-white/10 ${isActive || active(to) ? "bg-white/10" : ""}`}>
        {({ isActive }) => <>{(isActive || active(to)) && <span aria-hidden className="motion-settle absolute inset-y-2 left-0 w-1 rounded-full bg-signal" />}<Icon name={icon} />{label}</>}</NavLink></li>)}</ul></nav>
      <div className="mt-auto space-y-3"><SoundToggle words className="!justify-start !gap-3 px-3 font-bold" />{!member && <div className="grid grid-cols-2 gap-2"><Link to="/login" className="btn btn-small border-white/25 bg-transparent text-on-rail">Log in</Link><Link to="/signup" className="btn btn-small border-signal bg-signal text-on-fill">Sign up</Link></div>}{!busy && <div className="px-3"><span data-tour="sync" className="inline-block"><SyncPill s={sync} guest={!member} /></span></div>}
        <Link to="/character" className="rail-link py-2 hover:bg-white/10"><Character look={look} size={40} /><span className="min-w-0"><span className="block truncate">{name || (member ? "Your account" : "Guest")}</span><span className="block text-sm font-normal">Edit character</span></span></Link></div></aside>

    {!busy && <><header className="vt-top border-b border-line bg-surface md:hidden"><div className="flex items-center justify-between gap-3 px-4 py-2">
        <Link to="/home" className="inline-flex min-h-11 min-w-11 items-center gap-2 font-display text-xl font-bold">{logo}</Link><div className="flex items-center gap-1"><span data-tour="sync"><SyncPill s={sync} guest={!member} /></span><SoundToggle /></div></div>
        {!member && <div className="flex items-center gap-2 border-t border-line px-4 py-1.5"><span className="mr-auto text-sm text-muted">Looking around as a guest</span><Link to="/login" className="inline-flex min-h-11 items-center px-2 text-sm font-bold">Log in</Link><Link to="/signup" className="btn btn-small btn-primary">Sign up</Link></div>}</header>
      <nav aria-label="Main" className="vt-tabs fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="flex">{items.map(([to, label, icon]) => <li key={to} className="flex-1">
          <NavLink to={to} onClick={() => play("page")} className={({ isActive }) => `press group flex min-h-16 flex-col items-center justify-center gap-1 text-xs ${isActive || active(to) ? "font-bold text-ink" : "text-muted"}`}>
            {({ isActive }) => <><span className={`rounded-full px-3 py-0.5 ${isActive || active(to) ? "motion-settle bg-tint text-primary" : ""}`}><Icon name={icon} /></span>{label}</>}</NavLink></li>)}</ul></nav></>}

    {!envOk && !busy && <div className="mx-auto max-w-3xl px-4 pt-4 md:px-10"><Notice tone="due" alert>Accounts and sync are off right now. Practice still works on this device.</Notice></div>}
    <div id="content" tabIndex={-1} className="outline-none"><Suspense fallback={<RouteWait />}><Outlet /></Suspense></div></div>;
}
