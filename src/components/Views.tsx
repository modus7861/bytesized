import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type Location, useLocation, useNavigationType } from "react-router-dom";
import { calm } from "@bytesized/shared/app/prefs";
import { touring } from "@bytesized/shared/app/tour";

const can = typeof document !== "undefined" && "startViewTransition" in document; if (can) document.documentElement.classList.add("vt");
const DOORS = ["/login", "/signup"]; const depth = (p: string) => p.startsWith("/play") ? 3 : p.startsWith("/lesson") ? 2 : ["/", ...DOORS].includes(p) ? 0 : 1;
const places = new Map<string, number>(); // how far down each visited page was, for going back

/** Moves between pages. The new one fades over the old, rising when it leads deeper and sinking when it leads back. Everything that reads the address below this sees the page on screen, not the one on its way. */
export default function Views({ children }: { children: (shown: Location) => ReactNode }) {
  const next = useLocation(); const how = useNavigationType(); const [shown, setShown] = useState(next); const now = useRef(shown);
  useLayoutEffect(() => {
    const old = now.current; if (next === old) return; const moved = next.pathname !== old.pathname; if (moved) { places.set(old.key, scrollY); history.scrollRestoration = "manual"; }
    const swap = () => { now.current = next; flushSync(() => setShown(next)); if (moved) scrollTo({ top: how === "POP" ? places.get(next.key) ?? 0 : 0, behavior: "instant" }); };
    // Log in and sign up are one form, so switching between them only changes the fields.
    if (!moved || !can || calm() || touring() || document.visibilityState !== "visible" || (DOORS.includes(next.pathname) && DOORS.includes(old.pathname))) { now.current = next; setShown(next); if (moved) scrollTo({ top: how === "POP" ? places.get(next.key) ?? 0 : 0, behavior: "instant" }); return; }
    const d = depth(next.pathname) - depth(old.pathname); document.documentElement.dataset.nav = how === "POP" || d < 0 ? "back" : d > 0 ? "deep" : "side";
    const t = document.startViewTransition(swap); for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {}); // a faster tap replaces the animation, never the page
  }, [next, how]);
  return <>{children(shown)}</>;
}
