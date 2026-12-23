import { type ComponentType, lazy } from "react";

const KEY = "bs:refetched";
/**
 * A page loaded on demand. A deploy replaces these files, so a tab opened before it can ask for one that is gone.
 * Reload once to pick up the new version. If that was just tried, let the error screen explain.
 */
export const page = (load: () => Promise<{ default: ComponentType }>) => lazy(() => load().catch(err => {
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < 30_000) throw err;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { throw err; } // no storage means no way to stop a reload loop
  location.reload(); return new Promise<never>(() => {}); // keep the skeleton up until the reload
}));
