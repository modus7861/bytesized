import { decodeAvatar } from "./avatar";

/** Small choices that follow a learner between devices: their character, sound, and active path. */
export type PrefKey = "avatar" | "sound" | "path";
export type Pref = { value: string; at: string; owner: string | null };
export const PREF_OK: Record<PrefKey, (v: unknown) => boolean> = {
  avatar: v => decodeAvatar(v) !== null, sound: v => v === "on" || v === "off", path: v => typeof v === "string" && ["CC", "SEC+", "CYSA+", "PT+"].includes(v),
};
/** Which copy wins after sign-in. A copy made under another account never carries over; otherwise the newest one does. */
export function pickPref(k: PrefKey, local: Pref | null, remote: { value: unknown; at: unknown } | null, uid: string): { use: Pref | null; upload: boolean } {
  const mine = local && (local.owner === null || local.owner === uid) && PREF_OK[k](local.value) ? local : null;
  const theirs = remote && PREF_OK[k](remote.value) ? { value: remote.value as string, at: String(remote.at ?? ""), owner: uid } : null;
  if (mine && (!theirs || mine.at > theirs.at)) return { use: { ...mine, owner: uid }, upload: true };
  return { use: theirs, upload: false };
}
