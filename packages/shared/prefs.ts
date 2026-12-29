import { decodeAvatar } from "./avatar";

/** Small choices that follow a learner between devices: their character, sound, sound mix, and active path. */
export type PrefKey = "avatar" | "sound" | "mix" | "path";
export type Pref = { value: string; at: string; owner: string | null; /** For the character: the profile has this very choice. Anything else still waits to be sent. */ sent?: boolean };
export const isCert = (v: unknown): v is "CC" | "SEC+" | "CYSA+" | "PT+" => typeof v === "string" && ["CC", "SEC+", "CYSA+", "PT+"].includes(v);
/** Volume of each kind of sound, 0 to 10, saved as "8.8.8.6". */
export const BUSES = ["touch", "answers", "rewards", "alerts"] as const;
export type Bus = (typeof BUSES)[number]; export type Mix = Record<Bus, number>;
export const DEFAULT_MIX: Mix = { touch: 6, answers: 8, rewards: 8, alerts: 7 };
export const encodeMix = (m: Mix) => BUSES.map(b => m[b]).join(".");
export function decodeMix(v: unknown): Mix | null { const p = typeof v === "string" ? v.split(".") : []; return p.length === BUSES.length && p.every(x => /^(\d|10)$/.test(x)) ? (Object.fromEntries(BUSES.map((b, i) => [b, +p[i]])) as Mix) : null; }
export const PREF_OK: Record<PrefKey, (v: unknown) => boolean> = {
  avatar: v => decodeAvatar(v) !== null, sound: v => v === "on" || v === "off", mix: v => decodeMix(v) !== null, path: v => v === "none" || isCert(v), // "none" means every path is paused
};
/** Which copy wins after sign-in. A copy made under another account never carries over; otherwise the newest one does. */
export function pickPref(k: PrefKey, local: Pref | null, remote: { value: unknown; at: unknown } | null, uid: string): { use: Pref | null; upload: boolean } {
  const mine = local && (local.owner === null || local.owner === uid) && PREF_OK[k](local.value) ? local : null;
  const theirs = remote && PREF_OK[k](remote.value) ? { value: remote.value as string, at: String(remote.at ?? ""), owner: uid } : null;
  if (mine && (!theirs || mine.at > theirs.at)) return { use: { ...mine, owner: uid }, upload: true };
  return { use: theirs, upload: false };
}
