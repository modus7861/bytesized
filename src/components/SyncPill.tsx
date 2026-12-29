import { useEffect, useState } from "react";
import { onSync, syncAll, type SyncState } from "@bytesized/shared/app/bytesizedDb";
import { envOk } from "@bytesized/shared/app/env";
import { syncLabel } from "@bytesized/shared/copy/words";
import Icon from "./Icon";

export function useSync() {
  const [s, set] = useState<SyncState>({ status: "idle", pending: 0, failed: 0 });
  useEffect(() => onSync(set), []);
  return s;
}
/** Quiet by design: a neutral tone whatever happens, because the work is already safe on the device. Not shown during a drill. */
export default function SyncPill({ s, guest }: { s: SyncState; guest?: boolean }) {
  const [label, icon] = syncLabel(s, !envOk || !!guest || !!s.signedOut);
  return <div className="flex items-center gap-2"><span role="status" className="badge s-info"><span key={label} className="mood-in inline-flex items-center gap-1"><Icon name={icon} className={`size-4 ${label === "Synced" ? "text-primary" : ""}`} />{label}</span></span>
    {s.status === "error" && <button className="btn btn-small" onClick={() => void syncAll(true)}>Try now</button>}</div>;
}
