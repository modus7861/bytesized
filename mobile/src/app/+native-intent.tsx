import { takeLink } from "~/platform/link";

/** Every address the app is opened with comes through here first. A link that signs someone in goes to the log-in page, which shows how it went. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) { try { const rest = takeLink(path); return rest === path ? path : "/login"; } catch { return "/"; } }
