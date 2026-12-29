import type { Avatar } from "../avatar";

/**
 * How each character celebrates, written once for both apps. The phone reads these numbers directly, and `npm run moves` writes src/moves.css from them.
 * cheer: one short reaction to a right answer. win: the dance for a finished level. perfect: the show for a level with every answer right.
 * Only turns, moves, stretches and fades, so a small phone can keep up. Units are the drawing's own 120 grid.
 */
export type Frame = { at: number; r?: number; x?: number; y?: number; sx?: number; sy?: number; o?: number };
export type Ease = "linear" | "inOut" | "out" | "spring" | "step";
/** `lift` moves before it turns, so a jump goes up even halfway through a flip. */
export type Track = { f: Frame[]; ms: number; ease?: Ease; ox?: number; oy?: number; lift?: boolean };
/** `who` is the whole character. Of its limbs, every second one starts half a beat late. */
export type Move = { who?: Track; head?: Track; limb?: Track; foot?: Track };
export type Party = "cheer" | "win" | "perfect";
export const PARTIES = ["cheer", "win", "perfect"] as const;
/** How many times each one plays before the character settles. */
export const TIMES: Record<Party, number> = { cheer: 1, win: 5, perfect: 4 };

const f = (...all: [at: number, p?: Omit<Frame, "at">][]): Frame[] => all.map(([at, p]) => ({ at, ...p }));
const swing = (a: number, b: number, ms: number, p: Partial<Track> = {}): Track => ({ f: f([0, { r: a }], [0.5, { r: b }], [1, { r: a }]), ms, ...p });
const MID = { ox: 0.5, oy: 0.55, lift: true } as const;

export const PARTY: Record<Avatar["kind"], Record<Party, Move>> = {
  // Nibble pops and locks. A perfect level is a launch: crouch, lift off, one full turn, thud.
  bot: {
    cheer: { who: { f: f([0], [0.15, { sy: 0.86, sx: 1.08 }], [0.38, { y: -14, sy: 1.08 }], [0.52, { y: -14, r: -10 }], [0.66, { y: -14, r: 10 }], [0.86, { sy: 0.9, sx: 1.06 }], [1]), ms: 950, ease: "out" }, head: { f: f([0], [0.3], [0.45, { y: -10 }], [0.7, { y: -10, r: 8 }], [0.86], [1]), ms: 950, ease: "out" } },
    win: { who: { f: f([0, { r: -6, x: -6 }], [0.25, { r: 6, x: 6 }], [0.5, { r: -3, x: -6, y: -8 }], [0.75, { r: 3, x: 6, y: -8 }], [1, { r: -6, x: -6 }]), ms: 1600, ease: "step" }, head: { f: f([0, { r: 12 }], [0.25, { r: -12 }], [0.5, { y: -9 }], [0.75, { y: 0 }], [1, { r: 12 }]), ms: 1600, ease: "step" }, limb: { f: f([0, { r: -30 }], [0.25, { r: 30 }], [0.5, { r: -60 }], [0.75, { r: 20 }], [1, { r: -30 }]), ms: 1600, ease: "step" } },
    perfect: { who: { f: f([0], [0.12, { sy: 0.76, sx: 1.14 }], [0.3, { y: -24, sy: 1.14, sx: 0.92 }], [0.58, { y: -24, r: 360 }], [0.7, { r: 360, sy: 0.78, sx: 1.16 }], [0.8, { y: -7, r: 360 }], [0.9, { r: 360 }], [1, { r: 360 }]), ms: 2400, ease: "out", ...MID }, head: { f: f([0], [0.68], [0.76, { y: -13 }], [0.9], [1]), ms: 2400, ease: "out" }, limb: swing(-45, 45, 300) },
  },
  // Moat ducks into the shell. A perfect level spins it like a top.
  tortoise: {
    cheer: { who: { f: f([0], [0.25, { sy: 0.93 }], [0.4, { r: -5 }], [0.55, { r: 5 }], [0.75, { y: -6, sy: 1.05 }], [1]), ms: 1200 }, head: { f: f([0], [0.22, { y: 16, sx: 0.4, sy: 0.1, o: 0 }], [0.55, { y: 16, sx: 0.4, sy: 0.1, o: 0 }], [0.76, { y: -7, sy: 1.08 }], [1]), ms: 1200, ease: "out" } },
    win: { who: { f: f([0, { r: -15, x: -5 }], [0.5, { r: 15, x: 5 }], [1, { r: -15, x: -5 }]), ms: 1900 }, head: { f: f([0, { r: 10 }], [0.25, { y: -4 }], [0.5, { r: -10 }], [0.75, { y: -4 }], [1, { r: 10 }]), ms: 1900 }, limb: swing(-35, 25, 950), foot: { f: f([0], [0.5, { y: -5 }], [1]), ms: 950 } },
    perfect: { who: { f: f([0], [0.14, { sy: 0.9, sx: 1.06 }], [0.64, { r: 720, sy: 0.94 }], [0.78, { y: -17, r: 720, sy: 1.08 }], [0.9, { r: 720, sy: 0.86, sx: 1.1 }], [1, { r: 720 }]), ms: 2900, ...MID }, head: { f: f([0], [0.12, { y: 16, sx: 0.4, sy: 0.05, o: 0 }], [0.64, { y: 16, sx: 0.4, sy: 0.05, o: 0 }], [0.76, { y: -9, sy: 1.1 }], [1]), ms: 2900, ease: "out" }, limb: { f: f([0], [0.12, { sx: 0.2, sy: 0.2 }], [0.64, { sx: 0.2, sy: 0.2 }], [0.78, { r: -30 }], [1]), ms: 2900 } },
  },
  // Trace turns that head all the way round. A perfect level earns a barrel roll.
  owl: {
    cheer: { head: { f: f([0], [0.7, { r: 360 }], [0.85, { r: 372 }], [1, { r: 360 }]), ms: 1100, oy: 0.55 }, who: { f: f([0], [0.8, { sy: 1 }], [0.88, { sy: 0.92 }], [1]), ms: 1100 }, limb: swing(-14, 26, 300) },
    win: { head: { f: f([0, { r: -24 }], [0.25, { y: -3 }], [0.5, { r: 24 }], [0.75, { y: -3 }], [1, { r: -24 }]), ms: 1100 }, who: { f: f([0, { x: 5 }], [0.25, { y: -7 }], [0.5, { x: -5 }], [0.75, { y: -7 }], [1, { x: 5 }]), ms: 1100 }, limb: swing(-16, 30, 275), foot: { f: f([0], [0.5, { y: -4 }], [1]), ms: 550 } },
    perfect: { who: { f: f([0], [0.1, { sy: 0.84 }], [0.28, { y: -18, x: -9, r: -12 }], [0.44, { y: -20, x: 9, r: 12 }], [0.72, { y: -20, r: 360 }], [0.86, { r: 360, sy: 0.88, sx: 1.06 }], [1, { r: 360 }]), ms: 2800, ...MID }, limb: swing(-24, 38, 200) },
  },
  // Pivot is all arms. A perfect level is a pirouette.
  octopus: {
    cheer: { who: { f: f([0], [0.2, { sy: 0.68, sx: 1.18 }], [0.45, { y: -12, sy: 1.24, sx: 0.88 }], [0.68, { sy: 0.88, sx: 1.08 }], [0.84, { sy: 1.06, sx: 0.97 }], [1]), ms: 1000, ease: "out" }, limb: swing(-18, 24, 500) },
    win: { who: { f: f([0, { r: -9, x: -7 }], [0.25, { sy: 1.09, y: -4 }], [0.5, { r: 9, x: 7 }], [0.75, { sy: 1.09, y: -4 }], [1, { r: -9, x: -7 }]), ms: 1300 }, head: swing(9, -9, 1300), limb: { f: f([0, { r: -26, sy: 0.92 }], [0.5, { r: 26, sy: 1.08 }], [1, { r: -26, sy: 0.92 }]), ms: 650 } },
    perfect: { who: { f: f([0], [0.12, { sy: 0.74, sx: 1.14 }], [0.26, { y: -15, sx: -1 }], [0.38, { y: -17, sx: 1 }], [0.5, { y: -17, sx: -1 }], [0.62, { y: -15, sx: 1 }], [0.76, { sy: 0.72, sx: 1.2 }], [0.88, { sy: 1.1, sx: 0.95 }], [1]), ms: 2600 }, limb: swing(-34, 34, 325) },
  },
  // Mellow does not rush. A perfect level is simply floated through, one slow turn, eyes shut, fruit in place.
  capybara: {
    cheer: { who: { f: f([0], [0.35, { sy: 0.92, sx: 1.05 }], [0.6, { y: -5, sy: 1.04 }], [0.8, { sy: 0.97 }], [1]), ms: 1500 }, head: { f: f([0], [0.3, { y: 4, r: -5 }], [0.6, { y: -3, r: 3 }], [1]), ms: 1500 } },
    win: { who: { f: f([0, { r: -7, x: -4 }], [0.25, { sy: 0.95, sx: 1.03 }], [0.5, { r: 7, x: 4 }], [0.75, { sy: 0.95, sx: 1.03 }], [1, { r: -7, x: -4 }]), ms: 2600 }, head: swing(6, -6, 2600), limb: swing(-16, 16, 1300), foot: { f: f([0], [0.5, { y: -4 }], [1]), ms: 1300 } },
    perfect: { who: { f: f([0], [0.2, { y: -14 }], [0.3, { y: -17 }], [0.72, { y: -17, r: 360 }], [0.86, { y: -11, r: 360 }], [0.95, { r: 360, sy: 0.94, sx: 1.04 }], [1, { r: 360 }]), ms: 4400, ...MID }, limb: swing(-12, 12, 2200) },
  },
  // Biscuit gets the zoomies, and a perfect level ends in a flip.
  shihtzu: {
    cheer: { who: { f: f([0], [0.17, { y: -9, r: -6 }], [0.34, { sy: 0.92 }], [0.5, { y: -11, r: 6 }], [0.67, { sy: 0.92 }], [0.84, { y: -8 }], [1]), ms: 900, ease: "out" }, limb: swing(-20, 30, 180) },
    win: { who: { f: f([0, { x: -9, r: -5 }], [0.12, { x: -4, y: -9 }], [0.25, { x: 9, r: 5 }], [0.37, { x: 9, sx: -1 }], [0.5, { x: -9, y: -9, sx: -1 }], [0.62, { x: -9 }], [0.75, { y: -12 }], [0.87, { y: 0, sy: 0.9 }], [1, { x: -9, r: -5 }]), ms: 1700, lift: true }, head: swing(-9, 9, 425), limb: swing(-24, 34, 170), foot: { f: f([0, { x: 4 }], [0.5, { x: -4, y: -4 }], [1, { x: 4 }]), ms: 210 } },
    perfect: { who: { f: f([0], [0.1, { x: -15, r: -10 }], [0.22, { x: 15, r: 10 }], [0.34, { x: -15, r: -10 }], [0.44, { sy: 0.8, sx: 1.1 }], [0.6, { y: -23, r: 180 }], [0.74, { r: 360, sy: 0.84, sx: 1.1 }], [0.84, { y: -7, r: 360 }], [0.92, { r: 360 }], [1, { r: 360 }]), ms: 2300, ...MID }, limb: swing(-30, 40, 150) },
  },
  // Fathom dives, then breaches. A perfect level ends in a belly flop.
  whale: {
    cheer: { who: { f: f([0], [0.22, { sy: 0.82, sx: 1.1 }], [0.48, { y: -10, sy: 1.12, sx: 0.94 }], [0.72, { sy: 0.92, sx: 1.05 }], [1]), ms: 1100, ease: "out" }, limb: swing(-16, 28, 370) },
    win: { who: { f: f([0], [0.2, { y: 9, sy: 0.84, r: 5 }], [0.46, { y: -17, r: -15 }], [0.66, { y: 5, r: 9, sy: 0.92, sx: 1.05 }], [0.82, { y: -3, r: -3 }], [1]), ms: 2100, lift: true }, limb: swing(-20, 32, 525) },
    perfect: { who: { f: f([0], [0.16, { y: 11, sy: 0.74, sx: 1.12 }], [0.36, { y: -23, r: 90, sx: 0.96 }], [0.56, { y: -18, r: 360 }], [0.68, { y: 5, r: 360, sy: 0.66, sx: 1.24 }], [0.8, { y: -5, r: 360, sy: 1.1, sx: 0.95 }], [0.9, { r: 360, sy: 0.95 }], [1, { r: 360 }]), ms: 2800, ...MID }, limb: swing(-28, 40, 280) },
  },
};
/** The three newest characters groove their own way during a long wait. The first four are in the style sheet. */
export const GROOVE: Partial<Record<Avatar["kind"], Move>> = {
  capybara: { who: { f: f([0, { r: -4, x: -2 }], [0.5, { r: 4, x: 2 }], [1, { r: -4, x: -2 }]), ms: 2800 }, head: { f: f([0, { y: 1 }], [0.5, { y: -2 }], [1, { y: 1 }]), ms: 1400 } },
  shihtzu: { who: { f: f([0, { sy: 0.97 }], [0.25, { y: -5, r: -4 }], [0.5, { sy: 0.97 }], [0.75, { y: -5, r: 4 }], [1, { sy: 0.97 }]), ms: 800 }, limb: swing(-12, 20, 400) },
  whale: { who: { f: f([0, { r: -6, y: 1 }], [0.25, { y: -4 }], [0.5, { r: 6, y: 1 }], [0.75, { y: -4 }], [1, { r: -6, y: 1 }]), ms: 1800 }, limb: swing(-10, 18, 900) },
};
/** The small things thrown in the air, and the fruit that lands on a capybara. */
export const TOSS: Track = { f: f([0, { y: 10, o: 0, sx: 0.4, sy: 0.4 }], [0.25, { y: -4, o: 1, r: -14, sx: 1.3, sy: 1.3 }], [0.65, { y: -16, o: 1, r: 14, sx: 1.3, sy: 1.3 }], [1, { y: -26, o: 0, sx: 0.8, sy: 0.8 }]), ms: 1500 };
export const LAND: Track = { f: f([0, { y: -26, o: 0 }], [0.5, { y: 0, o: 1 }], [0.7, { y: -4, sy: 1.08 }], [1]), ms: 700, ease: "out" };

export const partyMove = (act: string | undefined, kind: Avatar["kind"]): { move: Move; times: number } | null => act === "dance" ? (GROOVE[kind] ? { move: GROOVE[kind], times: Infinity } : null) : act === "cheer" || act === "win" || act === "perfect" ? { move: PARTY[kind][act], times: TIMES[act] } : null;

// ---------- the web app's copy ----------
const EASE: Record<Ease, string> = { linear: "linear", inOut: "ease-in-out", out: "cubic-bezier(.2, .7, .3, 1)", spring: "cubic-bezier(.3, 1.6, .5, 1)", step: "cubic-bezier(0, 1, .15, 1)" };
const css = (p: Frame, lift?: boolean) => { const turn = `rotate(${p.r ?? 0}deg)`, move = `translate(${p.x ?? 0}px, ${p.y ?? 0}px)`; return `transform: ${lift ? `${move} ${turn}` : `${turn} ${move}`} scale(${p.sx ?? 1}, ${p.sy ?? 1});`; };
export function movesCss(): string {
  const rules: string[] = [], frames: string[] = [];
  const add = (name: string, where: string, t: Track, times: number, pivot = true) => {
    const fades = t.f.some(p => p.o !== undefined); frames.push(`@keyframes ${name} { ${t.f.map(p => `${+(p.at * 100).toFixed(1)}% { ${css(p, t.lift)}${fades ? ` opacity: ${p.o ?? 1};` : ""} }`).join(" ")} }`);
    rules.push(`${where} { ${pivot && (t.ox !== undefined || t.oy !== undefined) ? `transform-origin: ${(t.ox ?? 0.5) * 100}% ${(t.oy ?? 1) * 100}%; ` : ""}animation: ${name} ${t.ms}ms ${EASE[t.ease ?? "inOut"]} ${times === Infinity ? "infinite" : times} both; }`);
  };
  const one = (act: string, kind: string, m: Move, times: number) => { const at = `.rig.act-${act}.act-${kind}`;
    if (m.who) add(`${act}-${kind}-who`, `${at} .who`, m.who, times); if (m.head) add(`${act}-${kind}-head`, `${at} .head`, m.head, times); if (m.foot) add(`${act}-${kind}-foot`, `${at} .foot`, m.foot, Math.round(times * (m.who?.ms ?? m.foot.ms) / m.foot.ms));
    if (m.limb) { const n = times === Infinity ? times : Math.round(times * (m.who?.ms ?? m.limb.ms) / m.limb.ms); add(`${act}-${kind}-limb`, `${at} .hang, ${at} .sway`, m.limb, n); rules.push(`${at} .hang ~ .hang, ${at} .sway-b { animation-delay: ${-m.limb.ms / 2}ms; }`); } };
  for (const [kind, m] of Object.entries(GROOVE)) one("dance", kind, m, Infinity); for (const [kind, set] of Object.entries(PARTY)) for (const act of PARTIES) one(act, kind, set[act], TIMES[act]);
  add("toss", ".rig .fx", TOSS, 3); add("land", ".rig .topper", LAND, 1);
  return `/* Written by scripts/moves.mjs from packages/shared/art/moves.ts. Do not edit. */\n.rig .fx, .rig .topper { transform-box: fill-box; transform-origin: center; }\n${rules.join("\n")}\n${frames.join("\n")}\n`;
}
