/** A learner's character, saved as one short string such as "v3.owl.cyan.glasses.cap" so any client can draw it. A frame earned in quests adds a last part. */
export const KINDS = ["bot", "tortoise", "owl", "octopus"] as const;
export const TINTS = ["cyan", "cobalt", "phosphor", "amber", "coral"] as const;
export const EYEWEAR = ["none", "glasses", "visor"] as const;
export const GEAR = ["none", "headset", "cap", "badge"] as const;
export const FRAMES = ["none", "ring", "circuit", "crest", "aurora"] as const;
export type Avatar = { kind: (typeof KINDS)[number]; tint: (typeof TINTS)[number]; eyewear: (typeof EYEWEAR)[number]; gear: (typeof GEAR)[number]; frame?: (typeof FRAMES)[number] };
export const PARTS = { kind: KINDS, tint: TINTS, eyewear: EYEWEAR, gear: GEAR, frame: FRAMES } as const;
const ORDER = ["kind", "tint", "eyewear", "gear"] as const;

export const DEFAULT_AVATAR: Avatar = { kind: "bot", tint: "cyan", eyewear: "none", gear: "none" };
export const encodeAvatar = (a: Avatar) => ["v3", ...ORDER.map(k => a[k]), ...(a.frame && a.frame !== "none" ? [a.frame] : [])].join(".");
/** Account metadata is writable by its owner, so anything that is not a known part is refused. */
export function decodeAvatar(v: unknown): Avatar | null {
  const [version, ...parts] = typeof v === "string" ? v.split(".") : [];
  if (version !== "v3" || (parts.length !== ORDER.length && parts.length !== ORDER.length + 1) || !ORDER.every((k, i) => (PARTS[k] as readonly string[]).includes(parts[i]))) return null;
  const frame = parts[ORDER.length]; if (frame !== undefined && !(FRAMES as readonly string[]).includes(frame)) return null;
  return { ...Object.fromEntries(ORDER.map((k, i) => [k, parts[i]])), ...(frame && frame !== "none" ? { frame } : {}) } as Avatar;
}
