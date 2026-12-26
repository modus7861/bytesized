import type { Avatar } from "../../shared/avatar";
import type { Bus } from "../../shared/prefs";
import { mixNow, soundOn } from "./prefs";

/**
 * Every cue is synthesized on the device, so sound costs no download and works offline. Cues are layered (a body, a
 * sparkle, a tail of room) and vary a little in pitch and force each time, so repetition never sounds like a machine.
 * Nothing plays before the first tap or key press.
 */
export type Cue = "tap" | "lock" | "correct" | "miss" | "mastered" | "checkpoint" | "milestone" | "decay" | "ready" | "synced" | "page" | "grab" | "boing" | "beam" | "spark";
let ctx: AudioContext | null = null; let touched = false; const buses = {} as Record<Bus, GainNode>; let hush: AudioBuffer | null = null;
function start() { touched = true; if (soundOn()) void engine()?.resume(); }
if (typeof window !== "undefined") for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, start, { capture: true, passive: true });

function engine() {
  if (!ctx) try {
    const c = ctx = new AudioContext(); const squeeze = c.createDynamicsCompressor(); squeeze.threshold.value = -16; squeeze.ratio.value = 5; squeeze.connect(c.destination);
    hush = c.createBuffer(1, c.sampleRate, c.sampleRate); const n = hush.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    const room = c.createConvolver(); const len = Math.floor(c.sampleRate * 1.1); const ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; } room.buffer = ir;
    const wet = c.createGain(); wet.gain.value = 0.2; room.connect(wet).connect(squeeze);
    for (const [b, send] of [["touch", 0.15], ["answers", 0.5], ["rewards", 1], ["alerts", 0.7]] as const) { const g = buses[b] = c.createGain(); g.connect(squeeze); const s = c.createGain(); s.gain.value = send; g.connect(s).connect(room); }
  } catch { return null; }
  return ctx;
}

// ---------- voices ----------
type V = { bus: Bus; at?: number; f: number; len: number; vol: number };
const envelope = (at: number, len: number, vol: number, bus: Bus, attack = 0.006) => { const g = ctx!.createGain(); const t = ctx!.currentTime + at; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * force), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(buses[bus]); return { g, t }; };
let bend = 1, force = 1; // set once per cue: a few cents of pitch and a little velocity
/** A struck tone. One oscillator bends another, so the start is bright and the tail is pure, like a mallet on metal. */
function bell({ bus, at = 0, f, len, vol, ratio = 3.5, bright = 2 }: V & { ratio?: number; bright?: number }) {
  const { g, t } = envelope(at, len, vol, bus); const car = ctx!.createOscillator(), mod = ctx!.createOscillator(), amt = ctx!.createGain(); f *= bend; car.frequency.value = f; mod.frequency.value = f * ratio;
  amt.gain.setValueAtTime(f * bright, t); amt.gain.exponentialRampToValueAtTime(1, t + len * 0.45); mod.connect(amt).connect(car.frequency); car.connect(g); for (const o of [car, mod]) { o.start(t); o.stop(t + len + 0.03); }
}
/** A plain tone that can glide. */
function tone({ bus, at = 0, f, len, vol, to = f, type = "sine", attack }: V & { to?: number; type?: OscillatorType; attack?: number }) {
  const { g, t } = envelope(at, len, vol, bus, attack); const o = ctx!.createOscillator(); o.type = type; o.frequency.setValueAtTime(f * bend, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to * bend, t + len * 0.9); o.connect(g); o.start(t); o.stop(t + len + 0.03);
}
/** Filtered noise: clicks, breaths and swells. */
function air({ bus, at = 0, f, to, len, vol, q = 1, attack }: V & { to: number; q?: number; attack?: number }) {
  const { g, t } = envelope(at, len, vol, bus, attack); const s = ctx!.createBufferSource(), b = ctx!.createBiquadFilter(); s.buffer = hush; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(b).connect(g); s.start(t, Math.random() * 0.5, len + 0.03);
}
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
};
function run(make: () => void) {
  if (!touched || !soundOn() || !engine()) return;
  const go = () => { const mix = mixNow(); for (const b of Object.keys(buses) as Bus[]) buses[b].gain.value = (mix[b] / 10) ** 1.6 * 0.8; bend = 2 ** ((Math.random() - 0.5) / 30); force = 0.88 + Math.random() * 0.24; make(); };
  if (ctx!.state === "suspended") { void ctx!.resume().then(go).catch(() => {}); return; }
  try { go(); } catch { /* sound is never worth an error */ }
}
export const play = (cue: Cue, step = 0) => run(() => CUES[cue](step));
export const voice = (kind: Avatar["kind"]) => run(VOICES[kind]);
