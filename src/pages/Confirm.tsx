import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useSettledSoon } from "@bytesized/shared/app/access";
import { useAuth } from "@bytesized/shared/app/auth";
import { homeFor, useAvatar } from "@bytesized/shared/app/prefs";
import { appLink, confirm, readConfirm } from "@bytesized/shared/app/confirm";
import { FORGOT, RESET } from "@bytesized/shared/doors";
import Character from "../components/Character";
import { Dots, ListSkeleton } from "../components/Skeleton";
import { Notice } from "../components/Status";

/**
 * Where the button in a ByteSized email leads. A phone with the app opens the app instead and never shows this page. Everyone else confirms here with one tap:
 * mail scanners open links before people do, and a link that worked on opening would already be used up.
 */
export default function Confirm() {
  const { user, ready, admin } = useAuth(); const known = useSettledSoon(!!user); const look = useAvatar(); const [link] = useState(() => readConfirm(location.href)); const [state, setState] = useState<"ask" | "busy" | "done" | "bad">(link ? "ask" : "bad"); const app = link && appLink(link, navigator.userAgent);
  useEffect(() => { history.replaceState(history.state, "", location.pathname); }, []); // the code stays out of the address bar, the history and any screenshot
  const go = async () => { if (!link || state === "busy") return; setState("busy"); setState(await confirm(link) ? "done" : "bad"); };
  if (state === "done") return ready && user && known ? <Navigate to={link?.type === "recovery" ? RESET : homeFor(user, admin)} replace /> : <main className="page"><ListSkeleton rows={2} label="Signing you in" /></main>;
  if (state === "bad") return <main className="page"><Character look={look} mood="encouraging" size={120} /><h1 className="title">This link no longer works</h1><Notice tone="miss" alert>Email links work once, for one hour. If you already confirmed, log in. If not, log in and ask for a new link.</Notice><div className="flex flex-col gap-3 sm:flex-row"><Link className="btn btn-primary action" to="/login">Go to log in</Link><Link className="btn action" to={FORGOT}>Reset my password</Link></div></main>;
  const reset = link?.type === "recovery";
  return <main className="page"><Character look={look} mood="proud" size={120} /><h1 className="title">{reset ? "Set a new password" : "You are almost in"}</h1><p className="max-w-prose">{reset ? "Continue to the page where you choose a new password." : "One tap confirms your email and signs you in. You will not need your password."}</p>
    <div className="flex flex-col gap-3 sm:flex-row">{app && <a className="btn btn-primary action" href={app}>Open the ByteSized app</a>}<button className={`btn action ${app ? "" : "btn-primary"}`} onClick={() => void go()} disabled={state === "busy"}>{state === "busy" ? <Dots label="Signing you in" /> : app ? "Continue in this browser" : reset ? "Continue" : "Confirm and sign in"}</button></div></main>;
}
