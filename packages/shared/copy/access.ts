import type { Mood } from "../art/character";
import type { IconName } from "../art/icons";
import type { Access, Block, Policy, Status, View } from "../lease";
import { nameOf } from "./tracks";

/** What a held account reads, in both apps. It says what happened, that nothing was lost, and what to do. */
type Said = { title: string; text: string; icon: IconName; mood: Mood; /** Whether asking the server again can help. */ ask: boolean; /** Whether signing in is the way on. */ login: boolean };
const SAFE = "Everything you did is still saved on this device.";
const HELD: Record<Exclude<View, "open">, Said> = {
  paused: { title: "Test session paused by administrator", text: `Practice and sync are on hold for this account. ${SAFE} It opens again by itself when the administrator resumes it.`, icon: "pause", mood: "idle", ask: true, login: false },
  terminated: { title: "This account has been turned off", text: "An administrator ended access for this account. Nothing on your device was removed. If you think this is a mistake, contact the person who invited you.", icon: "lock", mood: "encouraging", ask: false, login: true },
  expired: { title: "Connect to keep going", text: `ByteSized checks in with your account from time to time, and that is due now. Connect to the internet and it opens by itself. ${SAFE}`, icon: "offline", mood: "offline", ask: true, login: false },
  clock: { title: "Your clock was set back", text: `The time on this device is earlier than when you last studied. Correct the date and time, or connect to the internet. ${SAFE}`, icon: "clock", mood: "skeptical", ask: true, login: false },
  login: { title: "Log in to keep going", text: `This account was signed out by the server. ${SAFE}`, icon: "lock", mood: "curious", ask: false, login: true },
};
/** `member` is false after signing out: the lease of the last account still ends, and only signing in gives a new one. */
export function heldText(a: Access, member = true): Said {
  if (a.view === "expired" && !member) return { ...HELD.login, text: `It has been a while since this device checked in with an account. ${SAFE}` };
  if (a.view === "paused" && a.cause === "release") return { ...HELD.paused, title: "This test is paused", text: `An administrator has paused this version or test group. ${SAFE} It opens again by itself when the test goes on.` };
  if (a.view === "paused" && a.cause === "device") return { ...HELD.paused, title: "This device cannot be used for the test", text: `The administrator asks for an unchanged phone and the current app for this account. Use another phone, or contact the person who invited you. ${SAFE}`, icon: "flag" };
  return HELD[a.view as Exclude<View, "open">];
}
const list = (p: Policy) => (p.tracks ?? []).map(nameOf).join(", ") || "None";
export function blockText(b: Block, p: Policy): { title: string; text: string; icon: IconName; to: string; cta: string } {
  switch (b) {
    case "path": return { title: "Not part of your test access", text: `Your administrator has opened these exams for you: ${list(p)}. Progress on your other paths is kept.`, icon: "tracks", to: "/paths", cta: "Choose a path" };
    case "view": return { title: "View only for now", text: "Your administrator has turned practice off for this account. Lessons, the map and the Almanac stay open.", icon: "book", to: "/home", cta: "Back to Home" };
    case "minutes": return { title: "That is all for today", text: `Your test access holds ${p.minutes} minutes of practice a day. Your place is saved, and more opens tomorrow.`, icon: "clock", to: "/home", cta: "Back to Home" };
    case "downloads": return { title: "Downloads are off", text: "Your administrator has turned downloads off for this account. What you already saved keeps working.", icon: "save", to: "/account", cta: "Back to Account" };
    case "social": return { title: "Community is off", text: "Your administrator has turned the community pages off for this account.", icon: "squad", to: "/home", cta: "Back to Home" };
  }
}
/** Shown under Privacy, because a test account can be seen by its administrators. */
export const OVERSIGHT = "Test administrators can see your email, active path, progress, streak and recent results. They also see this device's model, system and app version, when it was last used, and whether anything is waiting to sync. They can pause or end access to the app. They cannot see your password, your notes or anything else on your device.";

export const STATE: Record<Status, { label: string; tone: string; icon: IconName; does: string }> = {
  active: { label: "Active", tone: "s-ok", icon: "mastered", does: "Full access, downloads and sync." },
  paused: { label: "Paused", tone: "s-due", icon: "pause", does: "Everything stops on the next check. Progress stays on the device and syncs when you resume." },
  partial: { label: "Partial", tone: "s-learn", icon: "settings", does: "Opens only what you choose below." },
  terminated: { label: "Terminated", tone: "s-miss", icon: "lock", does: "Signs the account out everywhere and refuses new sign-ins until you turn it on again. Nothing is deleted." },
};
export const policyText = (p: Policy) => [p.view_only && "View only", p.tracks && `Only ${list(p)}`, p.minutes && `${p.minutes} minutes a day`, p.downloads === false && "No downloads", p.social === false && "No community"].filter(Boolean).join(", ") || "No limits";
export const LEASES: [number, string][] = [[5, "5 minutes, for testing"], [60, "1 hour"], [1440, "1 day"], [4320, "3 days"], [10080, "7 days"], [20160, "14 days"]];
export const leaseText = (m: number) => LEASES.find(([n]) => n === m)?.[1] ?? `${m} minutes`;
export const FLAG: Record<string, string> = { dev: "Development build", emulator: "Emulator or automated browser", root: "Rooted or jailbroken", clock: "Clock set back", lease: "Lease did not verify" };
