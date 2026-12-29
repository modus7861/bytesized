import type { Avatar } from "../avatar";
import type { Bus } from "../prefs";

/** Every sound the apps can make. The web app synthesizes them, and the phone app ships recordings made from the same recipes. */
export const CUE_NAMES = ["tap", "lock", "correct", "miss", "mastered", "checkpoint", "perfect", "milestone", "decay", "ready", "synced", "page", "grab", "boing", "beam", "spark"] as const;
export type Cue = (typeof CUE_NAMES)[number];

type V = { bus: Bus; at?: number; f: number; len: number; vol: number };
export type Bell = V & { ratio?: number; bright?: number }; export type Tone = V & { to?: number; type?: "sine" | "triangle" | "square"; attack?: number }; export type Air = V & { to: number; q?: number; attack?: number };
/** The recipes, written for three instruments: a struck bell, a gliding tone and filtered noise. The web app plays them live, and mobile/scripts/sounds.mjs records them. */
export function score({ bell, tone, air }: { bell: (x: Bell) => void; tone: (x: Tone) => void; air: (x: Air) => void }) {
const pad = (bus: Bus, at: number, fs: number[], len: number, vol: number) => fs.forEach((f, i) => { tone({ bus, at, f, len, vol, type: "triangle", attack: 0.09 }); tone({ bus, at, f: f * 1.004, len, vol: vol * 0.6, attack: 0.12 + i * 0.02 }); });
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; const note = (semi: number, root = 523.25) => root * 2 ** (semi / 12);

/** `step` is how many right answers in a row. Each one climbs the scale. */
  const CUES: Record<Cue, (step: number) => void> = {
  tap: () => { air({ bus: "touch", f: 2600, to: 1400, len: 0.03, vol: 0.3, q: 2 }); tone({ bus: "touch", f: 620, to: 500, len: 0.05, vol: 0.16 }); },
  page: () => air({ bus: "touch", f: 500, to: 1800, len: 0.16, vol: 0.12, q: 0.8, attack: 0.05 }),
  beam: () => { air({ bus: "touch", f: 700, to: 3200, len: 0.26, vol: 0.12, q: 1.4, attack: 0.08 }); tone({ bus: "touch", f: 392, to: 784, len: 0.24, vol: 0.12, attack: 0.05 }); },
  spark: () => [0, 4, 9].forEach((s, i) => bell({ bus: "rewards", at: i * 0.05, f: note(s, 1046.5), len: 0.3, vol: 0.09, bright: 1.2 })),
  grab: () => tone({ bus: "touch", f: 260, to: 420, len: 0.12, vol: 0.25 }),
  boing: () => { tone({ bus: "touch", f: 240, to: 620, len: 0.12, vol: 0.3 }); tone({ bus: "touch", at: 0.11, f: 560, to: 400, len: 0.16, vol: 0.2 }); },
  lock: () => { air({ bus: "answers", f: 3400, to: 900, len: 0.045, vol: 0.5, q: 3 }); tone({ bus: "answers", f: 210, to: 90, len: 0.12, vol: 0.5 }); bell({ bus: "answers", at: 0.05, f: 440, len: 0.1, vol: 0.14, bright: 3 }); },
  correct: step => { const i = Math.min(step, 8); const a = note(SCALE[i]), b = note(SCALE[i + 2]); bell({ bus: "answers", at: 0.09, f: a, len: 0.4, vol: 0.3 }); bell({ bus: "answers", at: 0.18, f: b, len: 0.6, vol: 0.3 }); if (step >= 2) bell({ bus: "answers", at: 0.27, f: a * 2, len: 0.5, vol: 0.12, bright: 1 }); if (step >= 4) air({ bus: "answers", at: 0.2, f: 5000, to: 9000, len: 0.3, vol: 0.06, attack: 0.08 }); },
  miss: () => { tone({ bus: "answers", at: 0.08, f: 233, to: 196, len: 0.34, vol: 0.34, type: "triangle" }); tone({ bus: "answers", at: 0.17, f: 185, to: 147, len: 0.42, vol: 0.3 }); air({ bus: "answers", at: 0.08, f: 400, to: 160, len: 0.2, vol: 0.14 }); },
  mastered: () => { pad("rewards", 0.05, [261.6, 329.6, 392], 1.3, 0.09); [0, 4, 7, 12].forEach((s, i) => bell({ bus: "rewards", at: 0.05 + i * 0.075, f: note(s), len: 0.9 - i * 0.08, vol: 0.22 })); },
  checkpoint: () => { ([[0, [0, 7]], [0.16, [0, 7]], [0.3, [5, 9]], [0.52, [7, 11, 14]], [0.8, [12, 16, 19]]] as [number, number[]][]).forEach(([at, chord], i) => chord.forEach(s => { bell({ bus: "rewards", at, f: note(s, 392), len: i === 4 ? 1.6 : 0.4, vol: 0.18, ratio: 2, bright: 1.6 }); tone({ bus: "rewards", at, f: note(s, 196), len: i === 4 ? 1.5 : 0.32, vol: 0.1, type: "triangle", attack: 0.02 }); })); tone({ bus: "rewards", at: 0.8, f: 98, to: 65, len: 0.7, vol: 0.4 }); air({ bus: "rewards", at: 0.5, f: 1200, to: 8000, len: 0.7, vol: 0.07, attack: 0.3 }); },
  perfect: () => { pad("rewards", 0, [261.6, 329.6, 392, 523.3], 1.9, 0.07); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => bell({ bus: "rewards", at: i * 0.075, f: note(s), len: 0.55, vol: 0.17 })); [12, 16, 19, 24].forEach(s => bell({ bus: "rewards", at: 0.62, f: note(s), len: 1.5, vol: 0.13, ratio: 2, bright: 1.6 })); tone({ bus: "rewards", at: 0.62, f: 131, to: 98, len: 0.7, vol: 0.34 }); air({ bus: "rewards", at: 0.3, f: 1500, to: 9000, len: 0.6, vol: 0.07, attack: 0.28 }); },
  milestone: () => { pad("rewards", 0, [349.2, 440, 523.3], 1.6, 0.08); SCALE.slice(0, 7).forEach((s, i) => bell({ bus: "rewards", at: 0.05 + i * 0.07, f: note(s, 698.5), len: 0.6, vol: 0.16 })); },
  decay: () => { [0, 0.42].forEach(at => { tone({ bus: "alerts", at, f: 330, to: 311, len: 0.36, vol: 0.24, type: "triangle", attack: 0.03 }); tone({ bus: "alerts", at: at + 0.02, f: 466, to: 440, len: 0.36, vol: 0.14, attack: 0.04 }); }); },
  ready: () => { bell({ bus: "alerts", f: 783.99, len: 0.35, vol: 0.18 }); bell({ bus: "alerts", at: 0.12, f: 1174.7, len: 0.6, vol: 0.18 }); },
  synced: () => { bell({ bus: "alerts", f: 1568, len: 0.18, vol: 0.09, bright: 1 }); bell({ bus: "alerts", at: 0.07, f: 2093, len: 0.22, vol: 0.07, bright: 1 }); },
};
/** Each character has its own voice when tapped. */
  const VOICES: Record<Avatar["kind"], () => void> = {
  bot: () => [880, 1175, 988].forEach((f, i) => tone({ bus: "touch", at: i * 0.07, f, len: 0.06, vol: 0.2, type: "square" })),
  tortoise: () => { tone({ bus: "touch", f: 180, to: 240, len: 0.18, vol: 0.4 }); tone({ bus: "touch", at: 0.17, f: 220, to: 165, len: 0.24, vol: 0.35 }); },
  owl: () => { tone({ bus: "touch", f: 392, to: 370, len: 0.16, vol: 0.35, attack: 0.03 }); tone({ bus: "touch", at: 0.2, f: 415, to: 330, len: 0.36, vol: 0.38, attack: 0.05 }); },
  octopus: () => [300, 420, 360, 520].forEach((f, i) => tone({ bus: "touch", at: i * 0.055, f, to: f * 1.6, len: 0.07, vol: 0.28 })),
  capybara: () => { [294, 330, 294].forEach((f, i) => tone({ bus: "touch", at: i * 0.11, f, to: f * 1.18, len: 0.1, vol: 0.34, attack: 0.02 })); tone({ bus: "touch", at: 0.36, f: 262, to: 220, len: 0.3, vol: 0.26, attack: 0.06 }); },
  shihtzu: () => [0, 0.15].forEach((at, i) => { tone({ bus: "touch", at, f: 520 + i * 90, to: 300, len: 0.09, vol: 0.42, type: "triangle", attack: 0.004 }); air({ bus: "touch", at, f: 1500, to: 700, len: 0.05, vol: 0.2, q: 1.5 }); }),
  whale: () => { tone({ bus: "touch", f: 165, to: 330, len: 0.42, vol: 0.38, attack: 0.09 }); tone({ bus: "touch", at: 0.38, f: 320, to: 196, len: 0.5, vol: 0.32, attack: 0.05 }); tone({ bus: "touch", at: 0.04, f: 331, to: 662, len: 0.4, vol: 0.08, attack: 0.1 }); },
};
  return { CUES, VOICES };
}
