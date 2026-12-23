import { useEffect, useState } from "react";
import { onSync, syncAll, type SyncState } from "../lib/bytesizedDb";
import { envOk } from "../lib/env";

export function useSync() {
  const [s, set] = useState<SyncState>({ status: "idle", pending: 0, failed: 0 });
  useEffect(() => onSync(set), []);
  return s;
}
export function syncLabel(s: SyncState) {
  if (s.status === "offline") return s.pending ? `Offline, ${s.pending} saved here` : "Offline";
  if (!envOk) return "On this device";
  if (s.status === "error") return "Sync problem";
  if (s.status === "syncing") return "Syncing";
  if (s.pending) return s.signedOut ? `${s.pending} saved here` : `${s.pending} to sync`;
  return "Up to date";
}
export default function SyncPill({ s }: { s: SyncState }) {
  const bad = s.status === "error"; const warn = s.status === "offline" || !envOk || s.pending > 0;
  return <div className="flex items-center gap-2">
    <span role="status" title={s.error} className={`notice ${bad ? "notice-bad" : warn ? "notice-warn" : "notice-ok"} rounded-full px-3 py-1 text-sm font-bold`}>{syncLabel(s)}</span>
    {bad && <button className="btn text-sm" onClick={() => void syncAll(true)}>Retry</button>}</div>;
}
