import type { Off, Platform, Store } from "@bytesized/shared/app/platform";
import type { Theme } from "@bytesized/shared/app/prefs";

/** The browser's answers to packages/shared/app/platform.ts. Every one is read when asked, so tests and private windows behave. */
const inPage = typeof window !== "undefined";
const box = (of: () => Storage): Store => ({ getItem: k => of().getItem(k), setItem: (k, v) => of().setItem(k, v), removeItem: k => of().removeItem(k), keys: () => Object.keys(of()) });
const hear = (t: EventTarget | undefined, names: string[], f: () => void): Off => { names.forEach(n => t?.addEventListener(n, f)); return () => names.forEach(n => t?.removeEventListener(n, f)); };
const win = inPage ? window : undefined, doc = typeof document !== "undefined" ? document : undefined;

export const platform: Platform = {
  supabaseUrl: String(import.meta.env.VITE_SUPABASE_URL ?? ""), supabaseKey: String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ""), accountRequired: __ACCOUNT_REQUIRED__, version: __APP_VERSION__,
  store: box(() => localStorage), session: box(() => sessionStorage),
  online: () => typeof navigator === "undefined" || navigator.onLine !== false, onOnline: f => hear(win, ["online"], f), onOffline: f => hear(win, ["offline"], f),
  visible: () => doc?.visibilityState !== "hidden", onVisible: f => hear(doc, ["visibilitychange"], () => { if (document.visibilityState === "visible") f(); }),
  onLeave(f) { const offs = [hear(doc, ["visibilitychange"], () => { if (document.visibilityState === "hidden") f(); }), hear(win, ["pagehide", "beforeunload"], f), hear(doc, ["freeze"], f)]; return () => offs.forEach(off => off()); }, // "freeze": a tab put to sleep
  calm: () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  quiet: () => platform.calm(),
  exclusive: async (name, run) => { const locks = typeof navigator !== "undefined" ? navigator.locks : undefined; if (locks) await locks.request(name, run); else await run(); },
  uuid: () => crypto.randomUUID(), buzz: kind => { navigator.vibrate?.(kind === "right" ? 12 : [10, 40, 10]); },
  theme: () => (doc?.documentElement.dataset.theme === "light" ? "light" : "dark"),
  applyTheme(t: Theme) { if (t === "light") document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme; document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = t === "light" ? "#f1f5f8" : "#10171f"; },
  vault: { getItem: async k => localStorage.getItem(k), setItem: async (k, v) => localStorage.setItem(k, v), removeItem: async k => localStorage.removeItem(k) }, sealed: false, leaseKeys: __LEASE_KEYS__, // a browser has no store of its own, so the signature is checked again on every visit
  device: () => ({ platform: "web", model: "", os: typeof navigator === "undefined" ? "" : /Android|iPhone|iPad|Windows|Mac OS|Linux|CrOS/.exec(navigator.userAgent)?.[0] ?? "", flags: typeof navigator !== "undefined" && navigator.webdriver ? ["emulator"] : [] }),
  arrivedOn: () => (typeof location === "undefined" ? "" : location.href), returnTo: path => location.origin + path,
};
