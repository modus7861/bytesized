/** A learner's character, saved as one short string such as "fox.calm.round.headset.mint" so any client can draw it. */
export const HEADS = ["shield", "lock", "packet", "fox", "cloud"] as const;
export const FACES = ["bright", "calm", "wink", "keen"] as const;
export const EYEWEAR = ["none", "round", "visor"] as const;
export const GEAR = ["none", "headset", "badge", "cap"] as const;
export const COLORS = ["indigo", "jungle", "mint", "scarlet", "pollen"] as const;
export type Avatar = { head: (typeof HEADS)[number]; face: (typeof FACES)[number]; eyewear: (typeof EYEWEAR)[number]; gear: (typeof GEAR)[number]; color: (typeof COLORS)[number] };
export const PARTS = { head: HEADS, face: FACES, eyewear: EYEWEAR, gear: GEAR, color: COLORS } as const;
const ORDER = ["head", "face", "eyewear", "gear", "color"] as const;

export const DEFAULT_AVATAR: Avatar = { head: "packet", face: "bright", eyewear: "none", gear: "none", color: "jungle" };
export const encodeAvatar = (a: Avatar) => ORDER.map(k => a[k]).join(".");
/** Account metadata is writable by its owner, so anything that is not a known part is refused. */
export function decodeAvatar(v: unknown): Avatar | null {
  const parts = typeof v === "string" ? v.split(".") : [];
  if (parts.length !== ORDER.length || !ORDER.every((k, i) => (PARTS[k] as readonly string[]).includes(parts[i]))) return null;
  return Object.fromEntries(ORDER.map((k, i) => [k, parts[i]])) as Avatar;
}

export type SavedAvatar = { value: string; at: string; owner: string | null };
/** Which copy wins after sign-in. A copy made under another account never carries over; otherwise the newest one does. */
export function pickAvatar(local: SavedAvatar | null, remote: { value: unknown; at: unknown } | null, uid: string): { use: SavedAvatar | null; upload: boolean } {
  const mine = local && (local.owner === null || local.owner === uid) && decodeAvatar(local.value) ? local : null;
  const theirs = remote && decodeAvatar(remote.value) ? { value: remote.value as string, at: String(remote.at ?? ""), owner: uid } : null;
  if (mine && (!theirs || mine.at > theirs.at)) return { use: { ...mine, owner: uid }, upload: true };
  return { use: theirs, upload: false };
}
