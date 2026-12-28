import { useEffect, useState } from "react";
import { platform } from "@bytesized/platform";
import { streakOf, streakText, week } from "../streak";
import { useStudy } from "./study";

/** The learner's day streak in words. It counts down by the minute, and catches up when the app comes back into view. */
export function useStreak() {
  const { days, ready } = useStudy(); const [now, setNow] = useState(Date.now); useEffect(() => { const look = () => setNow(Date.now()); const t = setInterval(look, 6e4); const off = platform.onVisible(look); return () => { clearInterval(t); off(); }; }, []); const at = Math.max(now, Date.now()); // an answer given a moment ago counts at once
  const s = streakOf(days, at); return { ready, streak: s, ...streakText(s, at), week: week(days, at) };
}
