import { type ReactNode, useRef, useState } from "react";
import { type Location, Link, Navigate, useNavigate } from "react-router-dom";
import { ask, useAccess, useAccessReady, useAsking, useBlock, usePractice } from "@bytesized/shared/app/access";
import { useAuth } from "@bytesized/shared/app/auth";
import { useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { useResetting } from "@bytesized/shared/app/reset";
import { blockText, heldText } from "@bytesized/shared/copy/access";
import { isDoor, turnedTo } from "@bytesized/shared/doors";
import { isCert } from "@bytesized/shared/prefs";
import type { Cert } from "@bytesized/shared/types";
import { platform } from "../platform";
import Character from "./Character";
import Icon from "./Icon";
import { Dots, ListSkeleton } from "./Skeleton";

/** Stands in front of every page. Without an account only the doors open, and for a super admin only the console and their settings (packages/shared/doors.ts), whichever way someone got here, Back included. While an account is held, or a page is closed for it, the page behind is not drawn at all. */
export default function Gate({ at, children }: { at: Location; children: ReactNode }) {
  const ready = useAccessReady(); const access = useAccess(); const path = usePath(); const cert = new URLSearchParams(at.search).get("cert"); const block = useBlock(at.pathname, at.pathname === "/almanac" && isCert(cert) ? cert as Cert : path); const { member, admin, leave } = useAuth(); const turned = turnedTo(at.pathname, { member, admin, resetting: useResetting() }); const had = useRef(false); if (member) had.current = true;
  const look = useAvatar(); const asking = useAsking(); const nav = useNavigate(); const [asked, setAsked] = useState(false); usePractice(ready && at.pathname === "/play" && access.view === "open" && !block);
  if (turned) return <Navigate to={turned} replace state={had.current || at.pathname === "/" || turned !== "/login" ? undefined : { from: { pathname: at.pathname, search: at.search } }} />; // a page asked for by its address opens after logging in. After signing out nothing is remembered
  if (isDoor(at.pathname)) return <>{children}</>; if (!ready) return <main className="page"><ListSkeleton rows={2} label="Opening ByteSized" /></main>;
  if (access.view !== "open") {
    const s = heldText(access, !!member); const out = async () => { await leave().catch(() => {}); nav("/login", { replace: true }); };
    return <main className="page"><div className="flex justify-center pt-6"><Character look={look} mood={s.mood} size={160} /></div><div role="alert" className="space-y-3"><h1 className="title">{s.title}</h1><p className="text-lg">{s.text}</p></div>
      {s.ask && <div className="space-y-2"><button className="btn btn-primary action" disabled={asking || !platform.online()} onClick={() => { setAsked(true); void ask(); }}>{asking ? <Dots label="Checking" /> : platform.online() ? "Check again" : "Waiting for a connection"}</button>{asked && !asking && platform.online() && <p role="status" className="text-sm text-muted">No change yet.</p>}</div>}
      <button className={`btn action ${s.login ? "btn-primary" : ""}`} onClick={() => void out()}>{member ? "Log in with another account" : "Log in"}</button></main>;
  }
  if (block) { const b = blockText(block, access.policy); return <main className="page"><div className="flex justify-center pt-6"><Character look={look} mood="curious" size={160} /></div><div className="space-y-3"><h1 className="title">{b.title}</h1><p className="text-lg">{b.text}</p></div><Link className="btn btn-primary action" to={b.to}><Icon name={b.icon} />{b.cta}</Link>{b.to !== "/account" && <Link className="btn action" to="/account">Account</Link>}</main>; }
  return <>{children}</>;
}
