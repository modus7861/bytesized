import { platform } from "@bytesized/platform";

/** Set from the moment a reset link signs someone in until they have a new password. It is kept on the device, so closing the app halfway does not open the rest of it. */
const KEY = "bs:reset"; const subs = new Set<() => void>(); let on = (() => { try { return platform.store.getItem(KEY) === "1"; } catch { return false; } })();
export const resetting = () => on; export const watchReset = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const put = (v: boolean) => { if (v === on) return; on = v; try { if (v) platform.store.setItem(KEY, "1"); else platform.store.removeItem(KEY); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); };
export const beginReset = () => put(true); export const endReset = () => put(false);
