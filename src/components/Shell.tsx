import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { envOk, envProblem } from "../lib/env";
import Icon, { type IconName } from "./Icon";
import SyncPill, { useSync } from "./SyncPill";

/** Header plus navigation: a thumb-reach bar at the bottom on phones, inline in the header on wider screens. */
export default function Shell() {
  const { user, profile } = useAuth(); const sync = useSync();
  const items: [string, string, IconName][] = [["/", "Home", "home"], ["/menu", "Tracks", "tracks"], ["/discuss", "Notes", "notes"], user ? ["/account", "Account", "account"] : ["/auth", "Sign in", "account"]];
  if (profile && profile.role !== "learner") items.push(["/admin", "Studio", "studio"]);
  return <div className="min-h-screen">
    <header className="bg-surface border-b border-line"><div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2">
      <Link to="/" className="font-display font-extrabold text-xl min-h-11 inline-flex items-center">ByteSized</Link>
      <SyncPill s={sync} /></div></header>
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:static sm:border-t-0 sm:border-b">
      <ul className="mx-auto flex max-w-3xl sm:gap-1 sm:px-3">{items.map(([to, label, icon]) => <li key={to} className="flex-1 sm:flex-none">
        <NavLink to={to} end={to === "/"} className="group flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold text-muted aria-[current=page]:text-ink sm:min-h-12 sm:flex-row sm:gap-2 sm:px-2 sm:text-base">
          <span className="rounded-full px-4 py-0.5 group-aria-[current=page]:bg-mark group-aria-[current=page]:text-mark-ink sm:px-2"><Icon name={icon} /></span>{label}</NavLink></li>)}</ul></nav>
    {!envOk && <p role="alert" className="notice notice-warn mx-4 mt-4 max-w-3xl md:mx-auto">{envProblem} Accounts and sync are off, but practice still works on this device.</p>}
    <Outlet /></div>;
}
