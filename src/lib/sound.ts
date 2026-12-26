import type { Avatar } from "@bytesized/shared/avatar";
import type { Bus } from "@bytesized/shared/prefs";
import { score, type Air, type Bell, type Cue, type Tone } from "@bytesized/shared/art/cues";
import { mixNow, soundOn } from "@bytesized/shared/app/prefs";

/**
 * Every cue is synthesized on the device, so sound costs no download and works offline. Cues are layered (a body, a
 * sparkle, a tail of room) and vary a little in pitch and force each time, so repetition never sounds like a machine.
 * Nothing plays before the first tap or key press.
 */
export type { Cue };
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
const envelope = (at: number, len: number, vol: number, bus: Bus, attack = 0.006) => { const g = ctx!.createGain(); const t = ctx!.currentTime + at; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * force), t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(buses[bus]); return { g, t }; };
let bend = 1, force = 1; // set once per cue: a few cents of pitch and a little velocity
/** A struck tone. One oscillator bends another, so the start is bright and the tail is pure, like a mallet on metal. */
function bell({ bus, at = 0, f, len, vol, ratio = 3.5, bright = 2 }: Bell) {
  const { g, t } = envelope(at, len, vol, bus); const car = ctx!.createOscillator(), mod = ctx!.createOscillator(), amt = ctx!.createGain(); f *= bend; car.frequency.value = f; mod.frequency.value = f * ratio;
  amt.gain.setValueAtTime(f * bright, t); amt.gain.exponentialRampToValueAtTime(1, t + len * 0.45); mod.connect(amt).connect(car.frequency); car.connect(g); for (const o of [car, mod]) { o.start(t); o.stop(t + len + 0.03); }
}
/** A plain tone that can glide. */
function tone({ bus, at = 0, f, len, vol, to = f, type = "sine", attack }: Tone) {
  const { g, t } = envelope(at, len, vol, bus, attack); const o = ctx!.createOscillator(); o.type = type; o.frequency.setValueAtTime(f * bend, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to * bend, t + len * 0.9); o.connect(g); o.start(t); o.stop(t + len + 0.03);
}
/** Filtered noise: clicks, breaths and swells. */
function air({ bus, at = 0, f, to, len, vol, q = 1, attack }: Air) {
  const { g, t } = envelope(at, len, vol, bus, attack); const s = ctx!.createBufferSource(), b = ctx!.createBiquadFilter(); s.buffer = hush; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(b).connect(g); s.start(t, Math.random() * 0.5, len + 0.03);
}
const { CUES, VOICES } = score({ bell, tone, air });
function run(make: () => void) {
  if (!touched || !soundOn() || !engine()) return;
  const go = () => { const mix = mixNow(); for (const b of Object.keys(buses) as Bus[]) buses[b].gain.value = (mix[b] / 10) ** 1.6 * 0.8; bend = 2 ** ((Math.random() - 0.5) / 30); force = 0.88 + Math.random() * 0.24; make(); };
  if (ctx!.state === "suspended") { void ctx!.resume().then(go).catch(() => {}); return; }
  try { go(); } catch { /* sound is never worth an error */ }
}
export const play = (cue: Cue, step = 0) => run(() => CUES[cue](step));
export const voice = (kind: Avatar["kind"]) => run(VOICES[kind]);
