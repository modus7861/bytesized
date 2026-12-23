/** A learner's character, saved as one short string such as "v2.civet.calm.visor.badge.mangga" so any client can draw it. */
export const KINDS = ["tarsier", "pangolin", "aspin", "civet"] as const;
export const FACES = ["bright", "calm", "wink", "keen"] as const;
export const EYEWEAR = ["none", "glasses", "visor"] as const;
export const GEAR = ["none", "headset", "badge", "cap"] as const;
export const TINTS = ["ube", "kalamansi", "mangga", "gumamela", "dagat"] as const;
export type Avatar = { kind: (typeof KINDS)[number]; face: (typeof FACES)[number]; eyewear: (typeof EYEWEAR)[number]; gear: (typeof GEAR)[number]; tint: (typeof TINTS)[number] };
export const PARTS = { kind: KINDS, face: FACES, eyewear: EYEWEAR, gear: GEAR, tint: TINTS } as const;
const ORDER = ["kind", "face", "eyewear", "gear", "tint"] as const;

export const DEFAULT_AVATAR: Avatar = { kind: "tarsier", face: "bright", eyewear: "none", gear: "none", tint: "mangga" };
export const encodeAvatar = (a: Avatar) => ["v2", ...ORDER.map(k => a[k])].join(".");
/** Account metadata is writable by its owner, so anything that is not a known part is refused. */
export function decodeAvatar(v: unknown): Avatar | null {
  const [version, ...parts] = typeof v === "string" ? v.split(".") : [];
  if (version !== "v2" || parts.length !== ORDER.length || !ORDER.every((k, i) => (PARTS[k] as readonly string[]).includes(parts[i]))) return null;
  return Object.fromEntries(ORDER.map((k, i) => [k, parts[i]])) as Avatar;
}
