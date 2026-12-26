/**
 * A learner's character, saved as one short string such as "v3.owl.cyan.glasses.cap" so any client can draw it. A frame earned in quests adds a last part.
 * The database takes lowercase letters only and five parts at most (0008_social.sql), so everything worn beyond a plain headset, cap or badge travels
 * together in the gear part: "z" and one letter each for headwear, neck, hand and aura. "a" is none and "b" is the first choice, so these four lists may only grow at the end.
 */
export const KINDS = ["bot", "tortoise", "owl", "octopus", "capybara", "shihtzu", "whale"] as const;
export const TINTS = ["cyan", "cobalt", "phosphor", "amber", "coral"] as const;
export const EYEWEAR = ["none", "glasses", "visor", "terminal", "shades", "monocle"] as const;
export const GEAR = ["none", "headset", "cap", "beanie", "hoodie", "laurel"] as const;
export const NECK = ["none", "badge", "scarf"] as const;
export const HELD = ["none", "mug", "key", "console"] as const;
export const AURA = ["none", "firewall", "signal"] as const;
export const FRAMES = ["none", "ring", "circuit", "crest", "aurora"] as const;
type Of<T extends readonly string[]> = T[number];
export type Avatar = { kind: Of<typeof KINDS>; tint: Of<typeof TINTS>; eyewear: Of<typeof EYEWEAR>; gear: Of<typeof GEAR>; neck?: Of<typeof NECK>; held?: Of<typeof HELD>; aura?: Of<typeof AURA>; frame?: Of<typeof FRAMES> };
export const PARTS = { kind: KINDS, tint: TINTS, eyewear: EYEWEAR, gear: GEAR, neck: NECK, held: HELD, aura: AURA, frame: FRAMES } as const;
const WORN = ["gear", "neck", "held", "aura"] as const;

export const DEFAULT_AVATAR: Avatar = { kind: "bot", tint: "cyan", eyewear: "none", gear: "none" };
/** A whole new outfit. A frame is earned, so it stays as it is. */
export function anyLook(now: Avatar, r = Math.random): Avatar {
  const one = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)]; const some = <T extends string>(a: readonly T[]) => (r() < 0.5 ? a[0] : one(a)); // about half the slots stay empty, so it never looks like a costume shop
  return { ...now, kind: one(KINDS), tint: one(TINTS), eyewear: some(EYEWEAR), gear: some(GEAR), neck: some(NECK), held: some(HELD), aura: some(AURA) };
}
const letter = (list: readonly string[], v = "none") => String.fromCharCode(97 + Math.max(0, list.indexOf(v)));
/** One plain item keeps its old name, so an app from before the other slots still shows it. */
function wear(a: Avatar): string {
  const on = WORN.filter(k => (a[k] ?? "none") !== "none"); if (!on.length) return "none";
  if (on.length === 1 && (a.gear === "headset" || a.gear === "cap")) return a.gear; if (on.length === 1 && a.neck === "badge") return "badge";
  return `z${WORN.map(k => letter(PARTS[k], a[k])).join("")}`;
}
function worn(v: string): Partial<Avatar> | null {
  if (v === "none" || v === "headset" || v === "cap") return { gear: v }; if (v === "badge") return { gear: "none", neck: "badge" }; if (!/^z[a-z]{4}$/.test(v)) return null;
  const all = WORN.map((k, i) => [k, PARTS[k][v.charCodeAt(i + 1) - 97]] as const); return all.some(([, x]) => !x) ? null : Object.fromEntries(all.filter(([k, x]) => k === "gear" || x !== "none"));
}
export const encodeAvatar = (a: Avatar) => ["v3", a.kind, a.tint, a.eyewear, wear(a), ...(a.frame && a.frame !== "none" ? [a.frame] : [])].join(".");
const known = <T extends readonly string[]>(list: T, v: string): v is T[number] => list.includes(v);
/** Account metadata is writable by its owner, so anything that is not a known part is refused. */
export function decodeAvatar(v: unknown): Avatar | null {
  const [version, kind, tint, eyewear, rest, frame = "none", ...more] = typeof v === "string" ? v.split(".") : [];
  if (version !== "v3" || more.length || rest === undefined || !known(KINDS, kind) || !known(TINTS, tint) || !known(EYEWEAR, eyewear) || !known(FRAMES, frame)) return null;
  const on = worn(rest); return on && { kind, tint, eyewear, gear: "none", ...on, ...(frame !== "none" ? { frame } : {}) };
}
