import { useState } from "react";
import { platform } from "@bytesized/platform";
import { useAuth } from "./auth";
import { flush, syncState } from "./bytesizedDb";

const WAIT = 8000; // a weak signal must not keep anyone in
/** Logging out from the top of any page. It asks once, because the button is always within reach of a stray tap. */
export function useLogOut() {
  const { leave, member, admin, user, name } = useAuth(); const [asking, setAsking] = useState(false); const [busy, setBusy] = useState(false); const waits = asking ? syncState().pending : 0;
  const who = user?.email || name; const text = `${who ? `You are logged in as ${who}. ` : ""}${admin ? "" : waits && !platform.online() ? "You are offline, so your newest work is not uploaded yet. It stays on this device and uploads when you log in again." : "Your progress is saved and comes back when you log in again."}`.trim();
  const out = async () => { if (busy) return; setBusy(true); if (!admin) await Promise.race([flush(true).catch(() => {}), new Promise(r => setTimeout(r, WAIT))]); await leave(); setBusy(false); setAsking(false); };
  return { member, asking, ask: () => setAsking(true), close: () => { if (!busy) setAsking(false); }, busy, text, out };
}
