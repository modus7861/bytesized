import { soundOn } from "./prefs";

/** Every cue is synthesized on the device, so sound costs no download and works offline. Nothing plays before the first tap or key press. */
export type Cue = "tap" | "lock" | "correct" | "mastered" | "miss" | "ready" | "synced" | "boop" | "milestone";
let ctx: AudioContext | null = null; let out: GainNode | null = null; let touched = false;
function start() { touched = true; if (soundOn()) void engine()?.resume(); }
if (typeof window !== "undefined") for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, start, { capture: true, passive: true });
function engine() {
  if (!ctx) try { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.22; out.connect(ctx.destination); } catch { return null; }
  return ctx;
}
/** One soft note that glides from f to g. */
function note(at: number, f: number, len: number, { g = f, type = "sine" as OscillatorType, vol = 0.5 } = {}) {
  const o = ctx!.createOscillator(), a = ctx!.createGain(); const t = ctx!.currentTime + at; o.type = type;
  o.frequency.setValueAtTime(f, t); if (g !== f) o.frequency.exponentialRampToValueAtTime(g, t + len);
  a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(vol, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(a).connect(out!); o.start(t); o.stop(t + len + 0.02);
}
/** A breath of filtered noise, for the whoosh. */
function air(at: number, len: number, from: number, to: number, vol: number) {
  const n = Math.floor(ctx!.sampleRate * len), b = ctx!.createBuffer(1, n, ctx!.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), a = ctx!.createGain(); const t = ctx!.currentTime + at; s.buffer = b; f.type = "lowpass";
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(a).connect(out!); s.start(t);
}
const CUES: Record<Cue, () => void> = {
  tap: () => note(0, 520, 0.05, { g: 440, vol: 0.18 }),
  lock: () => { note(0, 1300, 0.03, { g: 500, type: "triangle", vol: 0.5 }); note(0.045, 320, 0.05, { g: 220, type: "triangle", vol: 0.4 }); },
  correct: () => { note(0.1, 659, 0.22); note(0.2, 880, 0.34); },
  mastered: () => [659, 831, 988, 1319].forEach((f, i) => note(0.1 + i * 0.09, f, 0.55 - i * 0.05, { vol: 0.4 })),
  miss: () => { air(0.08, 0.22, 900, 160, 0.22); note(0.12, 170, 0.24, { g: 95, vol: 0.6 }); },
  ready: () => { note(0, 784, 0.16, { vol: 0.3 }); note(0.13, 1047, 0.3, { vol: 0.3 }); },
  synced: () => note(0, 1568, 0.07, { type: "triangle", vol: 0.16 }),
  boop: () => note(0, 420, 0.13, { g: 760, vol: 0.4 }),
  milestone: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(0.15 + i * 0.1, f, 0.5, { vol: 0.36, type: i % 2 ? "sine" : "triangle" })),
};
export function play(cue: Cue) {
  if (!touched || !soundOn() || !engine()) return;
  if (ctx!.state === "suspended") { void ctx!.resume().then(() => CUES[cue]()).catch(() => {}); return; }
  try { CUES[cue](); } catch { /* sound is never worth an error */ }
}
