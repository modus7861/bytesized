import type { Act, Mood } from "@bytesized/shared/art/character";
import { LAND, partyMove, TOSS, type Ease, type Frame, type Track } from "@bytesized/shared/art/moves";
import type { Avatar } from "@bytesized/shared/avatar";

/**
 * How each part of a character moves: the keyframes and rules of src/index.css, written as numbers for the UI thread.
 * tests/ui.test.ts reads the style sheet and fails when a keyframe or a class there has no counterpart here.
 */
/** Turn, then move, then stretch, as CSS applies them. */
export type Motion = { frames: Frame[]; ms: number; delay: number; times: number; ease: Ease; back?: boolean; reverse?: boolean; /** Moves before it turns. */ lift?: boolean; /** Pivot inside the part's own box. */ ox: number; oy: number };
const k = (...frames: Frame[]) => frames; const both = (f: Omit<Frame, "at">, mid: Omit<Frame, "at">, at = 0.5) => k({ at: 0, ...f }, { at, ...mid }, { at: 1, ...f });
export const KEYFRAMES = {
  breathe: both({}, { sx: 1.014, sy: 1.026 }), tilt: k({ at: 0 }, { at: 0.38 }, { at: 0.48, r: 4 }, { at: 0.62, r: 4 }, { at: 0.74, r: -3 }, { at: 0.88, r: -3 }, { at: 1 }), sway: both({ r: -5 }, { r: 6 }), scan: both({ y: -5, o: 0.2 }, { y: 6, o: 0.7 }), peer: both({ r: -3 }, { r: 8, y: -2 }),
  read: k({ at: 0, x: -3 }, { at: 0.45, x: 3 }, { at: 0.55, x: 3 }, { at: 1, x: -3 }), hop: both({ sy: 0.94 }, { y: -13, sy: 1.04 }, 0.45), spot: both({}, { sx: 0.65, sy: 0.65 }, 0.45), burst: k({ at: 0, o: 0, sx: 0.3, sy: 0.3 }, { at: 1 }), doubt: both({ r: -6 }, { r: -9, x: -2 }),
  sigh: k({ at: 0 }, { at: 0.3, sx: 1.02, sy: 1.05 }, { at: 0.6, sx: 1.03, sy: 0.96 }, { at: 1 }), nod: k({ at: 0 }, { at: 0.3, r: 5, y: 1 }, { at: 0.5, r: 3, y: 4 }, { at: 0.7, r: 5, y: 1 }, { at: 1 }), startle: k({ at: 0 }, { at: 0.4, y: -9, sy: 1.08 }, { at: 1 }), blink: k({ at: 0 }, { at: 0.95 }, { at: 0.975, sy: 0.08 }, { at: 1 }), blip: both({}, { o: 0.45 }), float: both({}, { y: -6 }),
  jog: both({ r: 4, sy: 0.98 }, { r: 4, y: -6, sy: 1.02 }), bob: both({ y: 1 }, { y: -1.5 }), stride: k({ at: 0, x: 7 }, { at: 0.5, x: -7 }, { at: 0.75, y: -7 }, { at: 1, x: 7 }), pump: both({ r: -22 }, { r: 18 }),
  tick: k({ at: 0, x: 48, o: 0 }, { at: 0.2, x: 28 }, { at: 0.8, x: -32 }, { at: 1, x: -52, o: 0 }), dash: k({ at: 0, x: 10, o: 0 }, { at: 0.4, x: 1, o: 0.9 }, { at: 1, x: -12, o: 0 }), ponder: k({ at: 0, r: -4 }, { at: 0.4, r: 7, y: -1 }, { at: 0.6, r: 7, y: -1 }, { at: 1, r: -4 }), "scan-eyes": both({ x: -2.5, y: -1 }, { x: 3, y: -2.5 }),
  thought: k({ at: 0, sx: 0.7, sy: 0.7, o: 0.45 }, { at: 0.3, sx: 1.15, sy: 1.15 }, { at: 0.7, sx: 0.7, sy: 0.7, o: 0.45 }, { at: 1, sx: 0.7, sy: 0.7, o: 0.45 }), beat: both({ r: -8, o: 0.7 }, { r: 8, y: -3 }), groove: both({ r: -4, x: -2 }, { r: 4, x: 2 }), bop: both({ y: 1.5 }, { y: -2 }),
  bounce: k({ at: 0, sy: 0.98 }, { at: 0.25, r: -3, y: -4 }, { at: 0.5, sy: 0.98 }, { at: 0.75, r: 3, y: -4 }, { at: 1, sy: 0.98 }), robot: k({ at: 0, r: -4 }, { at: 0.25, r: -4 }, { at: 0.5, x: 3 }, { at: 0.75, r: 4 }, { at: 1, x: -3 }), owl: k({ at: 0, r: -7, y: 1 }, { at: 0.25, y: -2 }, { at: 0.5, r: 7, y: 1 }, { at: 0.75, y: -2 }, { at: 1, r: -7, y: 1 }), wave: both({ r: -8, sy: 0.98 }, { r: 9, sy: 1.03 }),
} satisfies Record<string, Frame[]>;
type Name = keyof typeof KEYFRAMES; const INF = Infinity;
export type Setting = { mood: Mood; act?: Act; kind: Avatar["kind"]; alt: boolean };

/** A celebration plays a set number of times and then rests. A limb keeps time with the body. */
const danced = (t: Track, times: number, pivot: { ox: number; oy: number }, whole = t.ms, delay = 0): Motion => ({ frames: t.f, ms: t.ms, ease: t.ease ?? "inOut", times: times === INF ? INF : Math.round((times * whole) / t.ms), delay, ox: t.ox ?? pivot.ox, oy: t.oy ?? pivot.oy, lift: t.lift });
/** Which movement a part has, from its class names. Later lines win, in the order of the style sheet. */
export function motionOf(names: string, { mood, act, kind, alt }: Setting, delay = 0): Motion | null {
  const has = (c: string) => names.split(" ").includes(c); let m: (Omit<Motion, "frames"> & { name: Name }) | null = null; const up = mood === "hyped" || mood === "proud";
  const set = (name: Name, ms: number, ease: Ease = "inOut", p: Partial<Motion> = {}) => { m = { ox: m?.ox ?? 0.5, oy: m?.oy ?? 0.5, delay: m?.delay ?? 0, times: INF, reverse: false, back: false, ...p, name, ms, ease }; }; const tune = (p: Partial<Motion>) => { if (m) m = { ...m, ...p }; };
  if (has("fx")) return danced(TOSS, 3, { ox: 0.5, oy: 0.5 }, TOSS.ms, delay); if (has("topper")) return danced(LAND, 1, { ox: 0.5, oy: 0.5 });
  const p = partyMove(alt && act === "dance" ? undefined : act, kind); const late = has("sway-b") || has("second");
  if (p) { const { who, head, limb, foot } = p.move; const whole = who?.ms; if (has("who") && who) return danced(who, p.times, { ox: 0.5, oy: 1 }); if (has("head") && head) return danced(head, p.times, { ox: 0.5, oy: 0.9 }); if (has("foot") && foot) return danced(foot, p.times, { ox: 0.5, oy: 0.5 }, whole); if ((has("sway") || has("hang")) && limb) return danced(limb, p.times, has("raise") ? { ox: has("raise-b") ? 0 : 1, oy: 1 } : { ox: 0.5, oy: has("sway") ? 1 : 0 }, whole, late ? -limb.ms / 2 : 0); }
  if (has("who")) {
    set("breathe", mood === "offline" ? 6000 : 3800, "inOut", { ox: 0.5, oy: 1 }); if (mood === "hyped") set("hop", 540, "out", { times: 4 }); if (mood === "relieved") set("sigh", 3400); if (mood === "surprised") set("startle", 460, "spring", { times: 1 });
    if (act === "run") set("jog", 380); if (act === "dance") { set("groove", kind === "tortoise" ? 2400 : 1200); if (kind === "bot") set("robot", 2400, "step"); if (alt) set("bounce", 1200); }
  } else if (has("head")) {
    set("tilt", 8000, "inOut", { ox: 0.5, oy: 0.9 }); if (mood === "curious") set("peer", 2800); if (mood === "skeptical") set("doubt", 4400); if (mood === "encouraging") set("nod", 1800, "inOut", { times: 3 });
    if (act === "run") set("bob", 380); if (act === "think") set("ponder", 3600); if (act === "dance") { set("bop", 600); if (kind === "owl") set("owl", 1200); if (alt) tune({ reverse: true }); }
  } else if (has("look")) { if (mood === "focused") set("read", 3000); if (act === "think") set("scan-eyes", 2400); }
  else if (has("blink")) set("blink", 4900, "linear");
  else if (has("sway") || has("hang")) {
    const b = has("sway-b"); if (has("sway")) { set("sway", b ? 4100 : 3200, "inOut", { oy: 1, delay: b ? -1300 : 0 }); if (up) tune({ ms: 600 }); if (mood === "offline" && !act) return null; } else set("sway", 3700, "inOut", { ox: has("raise") ? (has("raise-b") ? 0 : 1) : 0.5, oy: has("raise") ? 1 : 0, reverse: true });
    if (act === "run") set("pump", 760, "inOut", { delay: b || has("second") ? -380 : 0 }); if (act === "dance") { tune({ ms: 1200 }); if (kind === "octopus" && has("sway")) set("wave", 1200, "inOut", { delay: b ? -600 : 0 }); }
  } else if (has("drape")) set("sway", 3700, "inOut", { oy: 0, reverse: true });
  else if (has("glow")) set("blip", 2200); else if (has("scan")) set("scan", 2600); else if (has("float")) set("float", 5000);
  else if (has("spot")) { if (mood === "hyped") set("spot", 540, "out", { times: 4 }); if (act === "run") set("spot", 380); }
  else if (has("burst-lines")) set("burst", 700, "spring", { oy: 0.6, times: 1 });
  else if (has("foot")) { if (act === "run") set("stride", 760, "linear", { delay: has("foot-b") ? -380 : 0 }); }
  else if (has("tick")) set("tick", 800, "linear"); else if (has("dash")) set("dash", 700, "linear"); else if (has("thought")) set("thought", 1450); else if (has("beat")) set("beat", 1200, "inOut", { oy: 1 });
  if (!m) return null; const { name, ...rest } = m as Omit<Motion, "frames"> & { name: Name }; return { ...rest, delay: rest.delay + delay, frames: KEYFRAMES[name] };
}

/** Where a movement is at a moment, as [turn, x, y, width, height, opacity]. Runs on the UI thread. */
export function frameAt(m: Motion, now: number): [number, number, number, number, number, number] {
  "worklet";
  const t = now - m.delay; const done = t >= m.ms * m.times; let p = t <= 0 ? 0 : done ? 1 : (t % m.ms) / m.ms; if (m.reverse) p = 1 - p; const f = m.frames; let i = 0; while (i < f.length - 2 && p >= f[i + 1].at) i++;
  const a = f[i], b = f[i + 1]; let q = Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at)));
  if (m.ease === "inOut") q = q * q * (3 - 2 * q); else if (m.ease === "out") q = 1 - (1 - q) ** 2.4; else if (m.ease === "spring") { const s = 1.9; q = 1 + (s + 1) * (q - 1) ** 3 + s * (q - 1) ** 2; } else if (m.ease === "step") q = Math.min(1, q * 8); // a snap, softened a little
  const mix = (x: number, y: number) => x + (y - x) * q; return [mix(a.r ?? 0, b.r ?? 0), mix(a.x ?? 0, b.x ?? 0), mix(a.y ?? 0, b.y ?? 0), mix(a.sx ?? 1, b.sx ?? 1), mix(a.sy ?? 1, b.sy ?? 1), mix(a.o ?? 1, b.o ?? 1)];
}
