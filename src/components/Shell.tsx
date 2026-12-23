import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { envOk, envProblem } from "../lib/env";
import Icon, { type IconName } from "./Icon";
import { Notice } from "./Status";
import SyncPill, { useSync } from "./SyncPill";

/** Header plus navigation: a thumb-reach bar at the bottom on phones, under the header on wider screens. */
export default function Shell() {
  const { user, profile } = useAuth(); const sync = useSync(); const staff = !!profile && profile.role !== "learner";
  const items: [string, string, IconName][] = [["/", "Home", "home"], ["/menu", "Tracks", "tracks"], ["/discuss", "Notes", "notes"], user ? ["/account", "Account", "account"] : ["/auth", "Sign in", "account"]];
  if (staff) items.push(["/admin", "Studio", "studio"]);
  return <div className="min-h-dvh">
    <a href="#content" className="btn btn-primary fixed left-4 top-2 z-30 -translate-y-20 focus:translate-y-0">Skip to content</a>
    <header className="border-b border-line bg-surface"><div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-2">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-display text-2xl font-bold"><img src="/icon.svg" alt="" className="size-7" />ByteSized</Link><SyncPill s={sync} guest={!user} /></div></header>
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:static sm:border-b sm:border-t-0">
      <ul className="mx-auto flex max-w-2xl sm:gap-2 sm:px-2">{items.map(([to, label, icon]) => <li key={to} className="flex-1 sm:flex-none">
        <NavLink to={to} end={to === "/"} className="group flex min-h-16 flex-col items-center justify-center gap-1 text-sm text-muted aria-[current=page]:font-bold aria-[current=page]:text-primary sm:min-h-12 sm:flex-row sm:px-2 sm:text-base">
          <span className="rounded-full px-4 py-0.5 transition-colors group-aria-[current=page]:bg-tint sm:px-1.5"><Icon name={icon} /></span>{label}</NavLink></li>)}</ul></nav>
    {!envOk && <div className="mx-auto max-w-2xl px-4 pt-4"><Notice tone="due" alert>{envProblem} Accounts and sync are off, but practice still works on this device.</Notice></div>}
    <div id="content" tabIndex={-1} className="outline-none"><Outlet /></div></div>;
}
