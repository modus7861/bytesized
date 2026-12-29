import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { usePath } from "@bytesized/shared/app/prefs";
import SoundToggle from "./SoundToggle";

/** The frame around everything before study: intro, sign up, log in and paths. */
export default function PublicShell() {
  const { member } = useAuth(); const path = usePath(); const { pathname } = useLocation(); const door = pathname === "/login" || pathname === "/signup"; const state = useLocation().state;
  return <div className="flex min-h-dvh flex-col"><a href="#content" className="btn btn-primary fixed left-4 top-2 z-40 -translate-y-20 focus:translate-y-0">Skip to content</a>
    <header className="vt-pub border-b border-line bg-surface"><div className="frame flex items-center gap-1 py-2 sm:gap-2">
      <Link to={member ? (path ? "/home" : "/paths") : "/"} className="mr-auto inline-flex min-h-11 min-w-11 items-center gap-2 font-display text-2xl font-bold"><img src="/icon.svg" alt="" width={32} height={32} /><span className="max-[379px]:sr-only">ByteSized</span></Link>
      <SoundToggle />{pathname !== "/welcome" && <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        <Link to="/paths" className="hidden min-h-11 items-center rounded-xl px-3 font-bold sm:inline-flex">Paths</Link>
        {member ? <><Link to="/account" className="inline-flex min-h-11 items-center rounded-xl px-3 font-bold">Account</Link>{path && <Link to="/home" className="btn btn-small btn-primary">Study</Link>}</>
          : <><Link to="/login" state={door ? state : undefined} className="inline-flex min-h-11 items-center rounded-xl px-3 font-bold">Log in</Link><Link to="/signup" state={door ? state : undefined} className="btn btn-small btn-primary">Sign up</Link></>}</nav>}</div></header>
    <div id="content" tabIndex={-1} className="flex-1 outline-none"><Outlet /></div>
    <footer className="border-t border-line bg-surface"><div className="frame space-y-2 py-6 text-sm text-muted"><p>ByteSized is an independent study tool. It is not affiliated with or endorsed by ISC2 or CompTIA. Exam names belong to their owners.</p>
      <p><Link className="link text-sm" to="/paths">Exam paths</Link></p></div></footer>
    {!member && pathname === "/" && <nav aria-label="Get started" className="dock bg-surface md:hidden"><div className="grid grid-cols-2 gap-3 px-4 py-3"><Link to="/login" className="btn">Log in</Link><Link to="/signup" className="btn btn-primary">Sign up</Link></div></nav>}</div>;
}
