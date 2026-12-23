import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { usePath } from "../lib/prefs";
import SoundToggle from "./SoundToggle";

/** The frame around everything before study: intro, sign up, log in and paths. */
export default function PublicShell() {
  const { user } = useAuth(); const path = usePath();
  return <div className="flex min-h-dvh flex-col"><a href="#content" className="btn btn-primary fixed left-4 top-2 z-40 -translate-y-20 focus:translate-y-0">Skip to content</a>
    <header className="border-b border-line bg-surface"><div className="frame flex items-center gap-1 py-2 sm:gap-2">
      <Link to="/" className="mr-auto inline-flex min-h-11 items-center gap-2 font-display text-2xl font-bold"><img src="/icon.svg" alt="" width={28} height={28} />ByteSized</Link>
      <SoundToggle /><nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
        <Link to="/paths" className="hidden min-h-11 items-center rounded-xl px-3 font-bold sm:inline-flex">Paths</Link>
        {user || path ? <Link to={path ? "/home" : "/paths"} className="btn btn-small btn-primary">Study</Link>
          : <><Link to="/login" className="inline-flex min-h-11 items-center rounded-xl px-3 font-bold">Log in</Link><Link to="/signup" className="btn btn-small btn-primary hidden sm:inline-flex">Sign up</Link></>}</nav></div></header>
    <div id="content" tabIndex={-1} className="flex-1 outline-none"><Outlet /></div>
    <footer className="border-t border-line bg-surface"><div className="frame space-y-2 py-6 text-sm text-muted"><p>ByteSized is an independent study tool. It is not affiliated with or endorsed by ISC2 or CompTIA. Exam names belong to their owners.</p>
      <p><Link className="link text-sm" to="/paths">Exam paths</Link> <a className="link ml-4 text-sm" href="https://github.com/modus7861/bytesized" rel="noreferrer">Source code</a></p></div></footer></div>;
}
