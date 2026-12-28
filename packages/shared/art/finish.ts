import type { Avatar } from "../avatar";
import type { Token } from "../copy/tokens";

/**
 * The run across the finish line, written once for both apps: a stage 360 wide and 250 high, a camera that turns, tilts and leans in, and a path for each character.
 * `win` is a pass and `perfect` is every answer right. Everything is a move, a turn, a stretch or a fade, so a small phone only shifts pictures it has already drawn.
 * The phone reads these numbers on its UI thread and the web app turns them into keyframes.
 */
export const STAGE = { w: 360, h: 250, /** Where feet touch the floor. */ floor: 214, hero: 104, gate: { w: 176, h: 158 } } as const;
type Kind = Avatar["kind"]; export type Finish = "win" | "perfect";
/** x is the middle of the character, y is how far off the floor it is. */
export type Pose = { at: number; x?: number; y?: number; r?: number; sx?: number; sy?: number };
/** rx and ry tilt and turn the whole scene in degrees, s leans in, x and y slide it. */
export type Shot = { at: number; rx?: number; ry?: number; rz?: number; s?: number; x?: number; y?: number };
export type Script = { ms: number; /** When the character goes through the ribbon. */ cross: number; /** The landing: sparks, a thump, and the dance begins. */ hit: number; hero: Pose[]; cam: Shot[]; /** How strong the speed lines are. */ rush: number; /** What is called out at the end. */ call: string };
export type Scene = "servers" | "castle" | "night" | "reef" | "spring" | "desk" | "sea";
export type Bit = "bolt" | "brick" | "feather" | "bubble" | "petal" | "paw" | "drop";
export type Show = { scene: Scene; bit: Bit; colors: Token[]; win: Script; perfect: Script };

const P = (...all: [number, Omit<Pose, "at">?][]): Pose[] => all.map(([at, p]) => ({ at, ...p }));
const C = (...all: [number, Omit<Shot, "at">?][]): Shot[] => all.map(([at, p]) => ({ at, ...p }));

export const FINISH: Record<Kind, Show> = {
  // Nibble: exact steps, then a rocket start. Perfect: straight up, one locked turn, and a landing that shakes the racks.
  bot: { scene: "servers", bit: "bolt", colors: ["signal", "phosphor", "amber"],
    win: { ms: 2500, cross: 0.6, hit: 0.72, rush: 0.7, call: "Task complete", hero: P([0, { x: 60 }], [0.36, { x: 108 }], [0.44, { x: 112, sy: 0.8, sx: 1.12 }], [0.6, { x: 160, y: 62, sy: 1.1, sx: 0.94 }], [0.72, { sy: 0.8, sx: 1.14 }], [0.82, { y: 10 }], [0.9], [1]), cam: C([0, { ry: -11, rx: 3, s: 1.04 }], [0.44, { ry: -7, s: 1.1, x: 14 }], [0.62, { ry: 6, rx: -5, s: 1.12 }], [0.74, { ry: 2, s: 1.03, y: 5 }], [1]) },
    perfect: { ms: 4200, cross: 0.36, hit: 0.72, rush: 1, call: "Perfect launch", hero: P([0, { x: 56 }], [0.26, { x: 112 }], [0.32, { x: 124, sy: 0.74, sx: 1.18 }], [0.4, { y: 34, sy: 1.16, sx: 0.9 }], [0.5, { y: 74 }], [0.54, { y: 76, r: 90 }], [0.58, { y: 76, r: 180 }], [0.62, { y: 74, r: 360 }], [0.72, { r: 360, sy: 0.72, sx: 1.22 }], [0.8, { y: 14, r: 360 }], [0.87, { r: 360, sy: 0.92, sx: 1.05 }], [1, { r: 360 }]), cam: C([0, { ry: -14, rx: 5, s: 1.05 }], [0.3, { ry: -10, s: 1.18, x: 26 }], [0.5, { ry: 7, rx: -9, s: 1.24, y: 14 }], [0.64, { ry: 11, rx: -11, s: 1.3, y: 12 }], [0.72, { rx: 7, s: 1.34, y: -14 }], [0.745, { rx: 5, rz: 1.6, s: 1.28, y: -4 }], [0.77, { rx: 3, rz: -1.2, s: 1.26 }], [0.8, { rz: 0.6, s: 1.2 }], [0.88, { s: 1.08 }], [1]) } },
  // Moat: no hurry, then a slide in the shell. Perfect: the shell spins like a top through the gate and stops dead.
  tortoise: { scene: "castle", bit: "brick", colors: ["phosphor", "amber", "edge"],
    win: { ms: 3000, cross: 0.62, hit: 0.76, rush: 0.35, call: "Wall holds", hero: P([0, { x: 78 }], [0.42, { x: 112 }], [0.5, { x: 114, sy: 0.86, sx: 1.06 }], [0.74, { x: 184, r: 360, sy: 0.88, sx: 1.05 }], [0.8, { x: 180, r: 360 }], [0.88, { y: 12, r: 360 }], [0.95, { r: 360, sy: 0.92, sx: 1.05 }], [1, { r: 360 }]), cam: C([0, { ry: -8, rx: 4, s: 1.06 }], [0.48, { ry: -5, s: 1.12, x: 14 }], [0.7, { ry: 7, rx: 3, s: 1.12 }], [0.84, { ry: 2, rx: -4, s: 1.05 }], [1]) },
    perfect: { ms: 4800, cross: 0.44, hit: 0.74, rush: 0.8, call: "Perfect defense", hero: P([0, { x: 74 }], [0.26, { x: 104 }], [0.32, { x: 104, sy: 0.84, sx: 1.08 }], [0.52, { x: 212, r: 720, sy: 0.88 }], [0.64, { x: 166, y: 50, r: 1080, sy: 0.94 }], [0.74, { r: 1080, sy: 0.78, sx: 1.16 }], [0.82, { y: 12, r: 1080, sy: 1.06 }], [0.9, { r: 1080, sy: 0.94, sx: 1.04 }], [1, { r: 1080 }]), cam: C([0, { ry: -10, rx: 6, s: 1.06 }], [0.32, { ry: -14, s: 1.22, x: 34 }], [0.52, { ry: 13, rx: 4, s: 1.22, x: -14 }], [0.64, { ry: -5, rx: -10, s: 1.3, y: 10 }], [0.74, { rx: 8, s: 1.32, y: -14 }], [0.77, { rx: 5, rz: -1.5, s: 1.26 }], [0.8, { rz: 0.8, s: 1.2 }], [0.9, { s: 1.07 }], [1]) } },
  // Trace: a silent glide down from the corner. Perfect: a full loop around the gate before the talons touch.
  owl: { scene: "night", bit: "feather", colors: ["amber", "on-rail", "cobalt"],
    win: { ms: 2700, cross: 0.6, hit: 0.76, rush: 0.5, call: "Case closed", hero: P([0, { x: 34, y: 86, r: 12 }], [0.28, { x: 92, y: 44, r: 8 }], [0.46, { x: 130, y: 16, r: -4 }], [0.62, { x: 176, y: 36, r: -14, sy: 1.06 }], [0.76, { sy: 0.9, sx: 1.06 }], [0.88, { y: 5 }], [1]), cam: C([0, { ry: -12, rx: -7, s: 1.08, y: 10 }], [0.46, { ry: -4, rx: 2, s: 1.12, x: 12 }], [0.64, { ry: 8, rx: -4, s: 1.12 }], [0.8, { s: 1.04 }], [1]) },
    perfect: { ms: 4600, cross: 0.34, hit: 0.76, rush: 0.9, call: "Perfect swoop", hero: P([0, { x: 30, y: 88, r: 14 }], [0.18, { x: 96, y: 26, r: 6 }], [0.32, { x: 168, y: 12, r: -12 }], [0.42, { x: 246, y: 40, r: -70 }], [0.5, { x: 228, y: 80, r: -160 }], [0.58, { x: 150, y: 82, r: -250 }], [0.66, { x: 142, y: 38, r: -340 }], [0.76, { r: -360, sy: 0.86, sx: 1.08 }], [0.86, { y: 8, r: -360, sy: 1.04 }], [1, { r: -360 }]), cam: C([0, { ry: -14, rx: -9, s: 1.08, y: 12 }], [0.32, { ry: 6, rx: 3, s: 1.2 }], [0.46, { ry: 14, rx: -8, rz: -2, s: 1.16, x: -18, y: 8 }], [0.6, { ry: -12, rx: -9, rz: 2, s: 1.2, x: 14, y: 8 }], [0.76, { rx: 6, s: 1.32, y: -14 }], [0.88, { s: 1.1 }], [1]) } },
  // Pivot: a cartwheel on eight arms. Perfect: a pirouette that lifts off and turns the water with it.
  octopus: { scene: "reef", bit: "bubble", colors: ["signal", "coral", "on-rail"],
    win: { ms: 2600, cross: 0.6, hit: 0.74, rush: 0.55, call: "Scope cleared", hero: P([0, { x: 58 }], [0.2, { x: 84, sy: 1.08, sx: 0.94 }], [0.36, { x: 108, sy: 0.84, sx: 1.1 }], [0.6, { x: 160, y: 30, r: 230 }], [0.74, { r: 360, sy: 0.8, sx: 1.14 }], [0.84, { y: 8, r: 360, sy: 1.08, sx: 0.95 }], [1, { r: 360 }]), cam: C([0, { ry: -10, s: 1.05 }], [0.4, { ry: -8, rz: -2, s: 1.12, x: 14 }], [0.62, { ry: 8, rz: 2.5, rx: -4, s: 1.12 }], [0.78, { s: 1.04 }], [1]) },
    perfect: { ms: 4400, cross: 0.38, hit: 0.76, rush: 0.8, call: "Perfect pivot", hero: P([0, { x: 54 }], [0.16, { x: 90, sy: 0.84, sx: 1.1 }], [0.36, { x: 176, y: 24, r: 360 }], [0.44, { r: 360, sy: 0.78, sx: 1.18 }], [0.5, { y: 36, r: 360, sx: -1 }], [0.55, { y: 54, r: 360 }], [0.6, { y: 66, r: 360, sx: -1 }], [0.65, { y: 72, r: 360 }], [0.69, { y: 64, r: 360, sx: -1 }], [0.76, { r: 360, sy: 0.74, sx: 1.22 }], [0.85, { y: 12, r: 360, sy: 1.12, sx: 0.92 }], [1, { r: 360 }]), cam: C([0, { ry: -13, s: 1.06 }], [0.3, { ry: -9, rz: -3, s: 1.16, x: 12 }], [0.44, { rx: 6, s: 1.16 }], [0.54, { ry: 14, rx: -6, s: 1.24, y: 8 }], [0.66, { ry: -12, rx: -10, s: 1.32, y: 10 }], [0.76, { rx: 6, s: 1.3, y: -12 }], [0.88, { s: 1.08 }], [1]) } },
  // Mellow: one long, level stroll that never speeds up. Perfect: a slow float, one turn, petals, and the camera breathes in with it.
  capybara: { scene: "spring", bit: "petal", colors: ["coral", "phosphor", "amber"],
    win: { ms: 3400, cross: 0.62, hit: 0.8, rush: 0, call: "Nice and easy", hero: P([0, { x: 84 }], [0.3, { x: 118, y: 2 }], [0.62, { x: 164, y: 10 }], [0.8, { sy: 0.96, sx: 1.03 }], [0.9, { y: 2 }], [1]), cam: C([0, { ry: -6, rx: 3, s: 1.1 }], [0.5, { ry: 3, rx: 0, s: 1.08 }], [0.8, { ry: 2, rx: -2, s: 1.05 }], [1]) },
    perfect: { ms: 5600, cross: 0.36, hit: 0.84, rush: 0, call: "Perfect calm", hero: P([0, { x: 84 }], [0.34, { x: 170, y: 6 }], [0.46, { y: 34 }], [0.56, { y: 46 }], [0.72, { y: 46, r: 360 }], [0.84, { r: 360, sy: 0.95, sx: 1.03 }], [0.92, { y: 2, r: 360 }], [1, { r: 360 }]), cam: C([0, { ry: -8, rx: 4, s: 1.12 }], [0.34, { ry: -2, s: 1.12 }], [0.56, { ry: 6, rx: -7, s: 1.26, y: 8 }], [0.74, { ry: -5, rx: -6, s: 1.28, y: 6 }], [0.88, { rx: 2, s: 1.1 }], [1]) } },
  // Biscuit: ears up, zigzag, pounce. Perfect: three pounces off the screens and a spin nobody asked for.
  shihtzu: { scene: "desk", bit: "paw", colors: ["amber", "coral", "signal"],
    win: { ms: 2100, cross: 0.6, hit: 0.72, rush: 0.9, call: "Alert closed", hero: P([0, { x: 46, r: 4 }], [0.14, { x: 96, y: 12, r: -6 }], [0.26, { x: 84, r: 4 }], [0.38, { x: 112, sy: 0.76, sx: 1.18 }], [0.58, { x: 166, y: 60, r: -14, sy: 1.12, sx: 0.94 }], [0.72, { sy: 0.8, sx: 1.16 }], [0.82, { y: 16, sx: -1 }], [0.92, { sy: 0.92 }], [1]), cam: C([0, { ry: -13, s: 1.06 }], [0.2, { ry: -8, rz: 1.5, s: 1.1 }], [0.38, { ry: -10, s: 1.2, x: 24 }], [0.6, { ry: 9, rx: -6, s: 1.14 }], [0.74, { rx: 3, s: 1.08 }], [1]) },
    perfect: { ms: 3800, cross: 0.28, hit: 0.76, rush: 1, call: "Perfect pounce", hero: P([0, { x: 44, r: 4 }], [0.1, { x: 104, sy: 0.76, sx: 1.18 }], [0.2, { x: 156, y: 50, r: -12 }], [0.3, { x: 262, y: 8, r: 8 }], [0.34, { x: 266, sy: 0.78, sx: -1.14 }], [0.44, { x: 180, y: 62, r: 14, sx: -1 }], [0.53, { x: 92, y: 6, r: -8, sx: -1 }], [0.57, { x: 90, sy: 0.76, sx: 1.16 }], [0.67, { x: 144, y: 74, r: 180 }], [0.76, { r: 360, sy: 0.74, sx: 1.22 }], [0.83, { y: 18, r: 360, sx: -1 }], [0.9, { r: 360, sy: 0.9 }], [1, { r: 360 }]), cam: C([0, { ry: -14, s: 1.06 }], [0.2, { ry: -4, s: 1.14 }], [0.34, { ry: 14, rz: -2, s: 1.16, x: -26 }], [0.46, { s: 1.12 }], [0.57, { ry: -14, rz: 2, s: 1.2, x: 28 }], [0.68, { rx: -10, s: 1.3, y: 12 }], [0.76, { rx: 8, s: 1.36, y: -14 }], [0.8, { rz: 1.4, s: 1.24 }], [0.83, { rz: -0.8, s: 1.18 }], [0.9, { s: 1.07 }], [1]) } },
  // Fathom: under the surface, then one great arc. Perfect: a breach that fills the screen, and the splash after it.
  whale: { scene: "sea", bit: "drop", colors: ["signal", "cobalt", "on-rail"],
    win: { ms: 2900, cross: 0.58, hit: 0.76, rush: 0.4, call: "Back to the surface", hero: P([0, { x: 60, y: -8, r: 4 }], [0.26, { x: 96, y: -34, r: 14, sy: 0.92 }], [0.38, { x: 116, y: -30, r: -20 }], [0.56, { x: 162, y: 60, r: -16, sy: 1.06 }], [0.76, { y: -10, r: 10, sy: 0.84, sx: 1.12 }], [0.88, { y: 6, r: -3, sy: 1.04 }], [1]), cam: C([0, { ry: -9, rx: 5, s: 1.06 }], [0.3, { ry: -7, rx: 8, s: 1.14, x: 12, y: -10 }], [0.56, { ry: 7, rx: -7, s: 1.12, y: 8 }], [0.78, { rx: 3, s: 1.06 }], [1]) },
    perfect: { ms: 4800, cross: 0.44, hit: 0.74, rush: 0.7, call: "Perfect breach", hero: P([0, { x: 56, y: -8, r: 4 }], [0.18, { x: 92, y: -40, r: 16, sy: 0.9 }], [0.3, { x: 118, y: -56, r: -8 }], [0.44, { x: 160, y: 40, r: -34, sy: 1.12, sx: 0.95 }], [0.54, { y: 78, r: -180, sy: 1.04 }], [0.64, { y: 68, r: -330 }], [0.74, { y: -14, r: -360, sy: 0.66, sx: 1.3 }], [0.84, { y: 14, r: -360, sy: 1.1, sx: 0.94 }], [0.92, { y: -4, r: -360, sy: 0.95 }], [1, { r: -360 }]), cam: C([0, { ry: -11, rx: 6, s: 1.08 }], [0.3, { ry: -8, rx: 12, s: 1.24, x: 18, y: -22 }], [0.46, { ry: 6, rx: -8, s: 1.18, y: 12 }], [0.6, { ry: 10, rx: -12, s: 1.26, y: 14 }], [0.74, { rx: 10, s: 1.34, y: -14 }], [0.78, { rx: 6, rz: 1, s: 1.26 }], [0.9, { s: 1.08 }], [1]) } },
};

// ---------- where everything is at a moment, from 0 to 1 ----------
/** The two keys around a moment and how far between them it is, eased at both ends. */
export function between(k: readonly { at: number }[], p: number): [number, number] { "worklet"; let i = 0; while (i < k.length - 2 && p >= k[i + 1].at) i++; const q = Math.min(1, Math.max(0, (p - k[i].at) / (k[i + 1].at - k[i].at))); return [i, q * q * (3 - 2 * q)]; }
/** [x from the middle, y down from the floor, turn, width, height] */
export function heroAt(s: Script, p: number): [number, number, number, number, number] {
  "worklet"; const [i, q] = between(s.hero, p); const a = s.hero[i], b = s.hero[i + 1]; const mix = (x: number, y: number) => x + (y - x) * q;
  return [mix(a.x ?? 180, b.x ?? 180) - 180, -mix(a.y ?? 0, b.y ?? 0), mix(a.r ?? 0, b.r ?? 0), mix(a.sx ?? 1, b.sx ?? 1), mix(a.sy ?? 1, b.sy ?? 1)];
}
/** [tilt, turn, roll, zoom, x, y] */
export function camAt(s: Script, p: number): [number, number, number, number, number, number] {
  "worklet"; const [i, q] = between(s.cam, p); const a = s.cam[i], b = s.cam[i + 1]; const mix = (x: number, y: number) => x + (y - x) * q;
  return [mix(a.rx ?? 0, b.rx ?? 0), mix(a.ry ?? 0, b.ry ?? 0), mix(a.rz ?? 0, b.rz ?? 0), mix(a.s ?? 1, b.s ?? 1), mix(a.x ?? 0, b.x ?? 0), mix(a.y ?? 0, b.y ?? 0)];
}
/** How far the run has come, from 0 to 1. The gate arrives as the character reaches it. */
export function runAt(s: Script, p: number): number { "worklet"; const q = Math.min(1, p / s.cross); return 1 - (1 - q) ** 1.8; }
/** How far each layer travels during the run. Far things move least, which is what gives the scene its depth. */
export const DEPTH = { back: 46, mid: 150, gate: 300, near: 420 } as const;
/** The turn of the scene moves near things more than far ones. */
export function lean(s: Script, p: number, depth: number): number { "worklet"; return camAt(s, p)[1] * depth; }
/** One half of the ribbon: [turn, slide, fade]. It snaps when the character goes through. */
export function ribbonAt(s: Script, p: number): [number, number, number] { "worklet"; const q = Math.min(1, Math.max(0, (p - s.cross) / 0.16)); const e = 1 - (1 - q) ** 2; return [e * 78, e * 10, 1 - q ** 3]; }
/** A speed line: [x, fade]. They run while the character does and stop with it. */
export function rushAt(s: Script, p: number, i: number): [number, number] { "worklet"; const q = (p * (s.ms / 420) * (1 + (i % 3) * 0.25) + i * 0.37) % 1; const near = p < s.cross ? 1 : Math.max(0, 1 - (p - s.cross) / 0.1); return [360 - q * 560, s.rush * near * Math.min(1, p / 0.06) * (0.35 + (i % 3) * 0.2)]; }
/** A spark thrown up by the landing: [x, y, turn, size, fade]. Perfect throws a second wave. */
export function bitAt(s: Script, p: number, i: number, n: number): [number, number, number, number, number] {
  "worklet"; const wave = i >= 12 ? 0.07 : 0; const t = Math.max(0, p - s.hit - wave) * s.ms / 1000; const life = Math.min(1.05, (1 - s.hit - wave) * s.ms / 1000); /* all gone when the clock stops */ const q = t / life; if (t <= 0 || q >= 1) return [0, 0, 0, 0.01, 0];
  const a = Math.PI * (0.08 + 0.84 * ((i % 12) + 0.5) / Math.min(12, n)); const v = 190 + (i % 4) * 46 + (wave ? 60 : 0); return [Math.cos(a) * v * t, -Math.sin(a) * v * 1.15 * t + 300 * t * t, (i % 2 ? 1 : -1) * t * 260, 0.7 + (i % 3) * 0.25, q < 0.6 ? 1 : (1 - q) / 0.4];
}
/** The ring that spreads along the floor: [size, fade]. */
export function ringAt(s: Script, p: number): [number, number] { "worklet"; const q = Math.min(1, Math.max(0, (p - s.hit) / Math.min(620 / s.ms, 1 - s.hit))); return [0.2 + q * 1.5, q <= 0 || q >= 1 ? 0 : 0.8 * (1 - q)]; }
/** The rays behind a perfect finish: [turn, size, fade]. */
export function raysAt(s: Script, p: number): [number, number, number] { "worklet"; const q = Math.min(1, Math.max(0, (p - s.hit + 0.03) / 0.1)); return [p * 40, 0.4 + 0.6 * q, (s.rush ? 0.5 : 0.28) * q]; }
/** The words called out: [size, turn, fade]. They land just after the character does. */
export function callAt(s: Script, p: number): [number, number, number] { "worklet"; const q = Math.min(1, Math.max(0, (p - s.hit - 0.03) * s.ms / 300)); return [1 + 0.9 * (1 - q) ** 2, -8 * (1 - q), q]; }

// ---------- the scenery, on a canvas 720 wide and 250 high ----------
export type Shape = { d: string; f: Token; o?: number };
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`; const disc = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
const row = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join(""); const G = STAGE.floor;
const WAVE = (y: number, h: number, step: number) => `M0 ${y}${row(720 / step, () => `q${step / 4} ${-h} ${step / 2} 0t${step / 2} 0`)}V250H0z`;
export const SCENES: Record<Scene, { sky: Token; floor: Token; back: Shape[]; mid: Shape[] }> = {
  servers: { sky: "stage", floor: "raised", back: [{ d: row(9, i => box(i * 84 + 8, 60 + (i % 3) * 14, 56, 160)), f: "line" }, { d: row(27, i => box(Math.floor(i / 3) * 84 + 16, 84 + (Math.floor(i / 3) % 3) * 14 + (i % 3) * 26, 40, 4)), f: "edge", o: 0.5 }],
    mid: [{ d: row(6, i => box(i * 126 + 20, 102, 78, G - 102)), f: "raised" }, { d: row(24, i => box(Math.floor(i / 4) * 126 + 30, 114 + (i % 4) * 24, 58, 12)), f: "canvas" }, { d: row(24, i => disc(Math.floor(i / 4) * 126 + 38, 120 + (i % 4) * 24, 2.6)), f: "phosphor" }, { d: row(12, i => disc(Math.floor(i / 2) * 126 + 48, 120 + (i % 2) * 48, 2.6)), f: "amber" }] },
  castle: { sky: "stage", floor: "raised", back: [{ d: `M0 170q90 -70 180 -10t180 -20t180 16t180 -20V250H0z`, f: "line" }, { d: row(3, i => box(i * 240 + 60, 78, 34, 100) + `M${i * 240 + 54} 78l23 -30l23 30z`), f: "edge", o: 0.45 }],
    mid: [{ d: box(0, 128, 720, G - 128) + row(20, i => box(i * 36, 112, 20, 16)), f: "edge", o: 0.8 }, { d: row(24, i => box((i % 12) * 60 + (i < 12 ? 6 : 34), i < 12 ? 142 : 172, 30, 8)), f: "line", o: 0.7 }, { d: row(4, i => `M${i * 180 + 90} 112v-40h30l-8 9l8 9h-26v22z`), f: "phosphor" }] },
  night: { sky: "rail", floor: "raised", back: [{ d: disc(150, 62, 26), f: "on-rail" }, { d: disc(162, 55, 23), f: "rail" }, { d: row(26, i => disc((i * 97) % 720, 14 + ((i * 53) % 110), 1 + (i % 3) * 0.6)), f: "on-rail", o: 0.7 }],
    mid: [{ d: row(12, i => { const x = i * 62 + 20, h = 66 + (i % 3) * 22; return `M${x - 26} ${G}L${x} ${G - h}L${x + 26} ${G}z`; }), f: "stage" }, { d: row(8, i => box(i * 94, G - 28 - (i % 2) * 16, 56, 60)), f: "line" }, { d: row(8, i => box(i * 94 + 12, G - 18 - (i % 2) * 16, 8, 9) + box(i * 94 + 32, G - 18 - (i % 2) * 16, 8, 9)), f: "amber", o: 0.9 }] },
  reef: { sky: "tint", floor: "stage", back: [{ d: row(18, i => disc((i * 83) % 720, 30 + ((i * 47) % 130), 3 + (i % 4) * 2)), f: "signal", o: 0.22 }, { d: `M0 190q60 -50 120 -8t120 -10t120 4t120 -12t120 8t120 -4V250H0z`, f: "stage" }],
    mid: [{ d: row(9, i => { const x = i * 82 + 20; return `M${x} ${G}q-16 -30 0 -52t0 -44q12 24 6 46t6 50z`; }), f: "phosphor", o: 0.6 }, { d: row(6, i => { const x = i * 122 + 62; return `M${x} ${G}v-26h-14v-18h8v10h6v-22h8v34h8v-14h8v22h-16v14z`; }), f: "coral", o: 0.75 }] },
  spring: { sky: "stage", floor: "raised", back: [{ d: `M0 200L110 78L190 160L290 60L400 180L500 92L600 170L720 90V250H0z`, f: "line" }, { d: `M290 60l-26 28l16 -4l12 10l12 -9l14 6zM110 78l-20 26l12 -4l9 8l10 -7l10 4z`, f: "on-rail", o: 0.8 }],
    mid: [{ d: row(5, i => `M${i * 156 + 10} ${G}q62 -30 124 0z`), f: "signal", o: 0.55 }, { d: row(15, i => { const x = Math.floor(i / 3) * 156 + 128 + (i % 3) * 9; return `M${x} ${G}l-2 ${-34 - (i % 3) * 9}h4z` + disc(x, G - 36 - (i % 3) * 9, 3.4); }), f: "phosphor", o: 0.8 }, { d: row(10, i => { const x = Math.floor(i / 2) * 156 + 46 + (i % 2) * 34; return `M${x} ${G - 30}q-9 -14 0 -26t0 -24q-13 12 -5 24t-1 26z`; }), f: "on-rail", o: 0.3 }] },
  desk: { sky: "stage", floor: "raised", back: [{ d: row(5, i => box(i * 146 + 14, 36, 126, 82)), f: "rail" }, { d: row(5, i => { const x = i * 146 + 24, y = 98; return `M${x} ${y}l18 -20l16 12l20 -34l18 22l22 -10l12 8v3l-12 -7l-22 10l-18 -22l-20 34l-16 -12l-18 20z`; }), f: "signal" }, { d: row(5, i => box(i * 146 + 24, 46, 40, 5)), f: "amber" }],
    mid: [{ d: row(5, i => box(i * 152 + 10, 166, 120, 8) + box(i * 152 + 18, 174, 8, G - 174) + box(i * 152 + 114, 174, 8, G - 174)), f: "edge" }, { d: row(5, i => box(i * 152 + 30, 126, 50, 34) + box(i * 152 + 51, 160, 8, 6)), f: "canvas" }, { d: row(15, i => box(Math.floor(i / 3) * 152 + 36, 133 + (i % 3) * 8, 24 + (i % 3) * 6, 3)), f: "phosphor" }] },
  sea: { sky: "tint", floor: "cobalt", back: [{ d: disc(210, 132, 34), f: "amber" }, { d: WAVE(158, 7, 120), f: "cobalt", o: 0.5 }, { d: `M430 156l6 -34h4v34zM442 126l24 28h-24z`, f: "on-rail", o: 0.8 }], mid: [{ d: WAVE(184, 10, 90), f: "cobalt", o: 0.8 }, { d: WAVE(200, 8, 72), f: "signal", o: 0.35 }] },
};
/** One spark of each kind, on a 20 grid. */
export const BITS: Record<Bit, string> = {
  bolt: "M12 1L3 11h6l-2 8l10 -11h-6z", brick: "M2 5h16v10H2z", feather: "M17 2C7 3 3 9 4 18l2 0C7 14 15 13 17 2z", bubble: "M10 2a8 8 0 1 0 0 16a8 8 0 1 0 0 -16zM10 5a5 5 0 0 1 0 10a5 5 0 0 1 0 -10z",
  petal: "M10 1C17 7 16 14 10 19C4 14 3 7 10 1z", paw: "M10 10c4 0 6 4 5 6c-1 2 -3 1 -5 1s-4 1 -5 -1c-1 -2 1 -6 5 -6zM2.500 9a2 2.600 0 1 0 4 0a2 2.600 0 1 0 -4 0zM6.500 4a2 2.600 0 1 0 4 0a2 2.600 0 1 0 -4 0zM11 4.500a2 2.600 0 1 0 4 0a2 2.600 0 1 0 -4 0zM14.500 9.500a2 2.600 0 1 0 4 0a2 2.600 0 1 0 -4 0z", drop: "M10 1C14 8 17 10 17 13a7 6.500 0 0 1 -14 0C3 10 6 8 10 1z",
};
/** Long thin rays from the middle of a 400 square. */
export const RAYS = row(14, i => { const a = (i / 14) * Math.PI * 2, w = 0.075; const at = (t: number) => `${(200 + 200 * Math.cos(t)).toFixed(1)} ${(200 + 200 * Math.sin(t)).toFixed(1)}`; return `M200 200L${at(a - w)}L${at(a + w)}z`; });
/** Posts and a banner, on a canvas the size of the gate. The ribbon and the words are drawn over it. */
export const GATE: Shape[] = [{ d: box(6, 22, 12, 136) + box(158, 22, 12, 136), f: "edge" }, { d: box(6, 60, 12, 14) + box(6, 96, 12, 14) + box(158, 60, 12, 14) + box(158, 96, 12, 14), f: "amber" }, { d: `M0 6q0 -6 6 -6h164q6 0 6 6v26q0 6 -6 6H6q-6 0 -6 -6z`, f: "cobalt" }];
/** Marks on the floor that rush by, and the water in front of a whale. */
export const NEAR: Shape[] = [{ d: row(12, i => `M${i * 80} 6h34l-7 5h-34z`), f: "edge", o: 0.5 }];
export const SURF: Shape[] = [{ d: `M0 12${"q20 -11 40 0t40 0".repeat(12)}V120H0z`, f: "cobalt" }, { d: `M0 26${"q20 -9 40 0t40 0".repeat(12)}v5${"q-20 -9 -40 0t-40 0".repeat(12)}z`, f: "signal", o: 0.6 }];
