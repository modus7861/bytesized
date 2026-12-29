import { LOGIN, RESET } from "@bytesized/shared/doors";
import { isReset, takeLink } from "~/platform/link";

/** Every address the app is opened with comes through here first, whether the app was closed or already open. A link that signs someone in goes to the log-in page, and a reset link to the page that sets a new password. Both show how it went. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) { try { const rest = takeLink(path); return rest === path ? path : isReset(path) ? RESET : LOGIN; } catch { return "/"; } }
