import { useEffect, useState } from "react";
import { onSync, syncAll, type SyncState } from "../lib/bytesizedDb";
import { envOk } from "../lib/env";
import Icon, { type IconName } from "./Icon";

export function useSync() {
  const [s, set] = useState<SyncState>({ status: "idle", pending: 0, failed: 0 });
  useEffect(() => onSync(set), []);
  return s;
}
/** The step a sync is on, in words, for places with room to say it. */
export const STAGES = { content: "Checking for new incidents", upload: "Sending your changes", download: "Getting your progress" } as const;
export function syncLabel(s: SyncState, guest = false): [string, IconName] {
  if (s.status === "offline") return [s.pending ? `Offline, ${s.pending} queued` : "Offline", "offline"];
  if (!envOk || guest || s.signedOut) return ["On this device", "mastered"];
  if (s.status === "error") return ["Sync paused", "missed"];
  if (s.status === "syncing") return ["Syncing", "sync"];
  if (s.pending) return [`${s.pending} queued`, "due"];
  return ["Synced", "mastered"];
}
/** Quiet by design: neutral slate whatever happens, because the work is already safe on the device. Not shown during a drill. */
export default function SyncPill({ s, guest }: { s: SyncState; guest?: boolean }) {
  const [label, icon] = syncLabel(s, guest);
  return <div className="flex items-center gap-2"><span role="status" title={s.error} className="badge s-info"><span key={label} className="mood-in inline-flex items-center gap-1"><Icon name={icon} className={`size-4 ${label === "Synced" ? "text-primary" : ""}`} />{label}</span></span>
    {s.status === "error" && <button className="btn btn-small" onClick={() => void syncAll(true)}>Try now</button>}</div>;
}
