// Records every cue in packages/shared/art/cues.ts as a small WAV file, so the phone app plays the web app's own sounds with no signal and no delay.
// Run with: npm run sounds (from mobile/), after changing a recipe.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = new URL("../../", import.meta.url); const { runnerImport } = await import(createRequire(new URL("package.json", root)).resolve("vite"));
const { module: { CUE_NAMES, score } } = await runnerImport(fileURLToPath(new URL("packages/shared/art/cues.ts", root)), { configFile: false, logLevel: "error" });
const RATE = 22050; const out = new URL("../assets/sounds/", import.meta.url); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
let seed = 7; const noise = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return seed / 2147483648; }; // the same noise every time, so an unchanged recipe gives an unchanged file
const ROOM = { touch: 0.15, answers: 0.5, rewards: 1, alerts: 0.7 };
let dry, send;
const shape = (t, len, vol, attack) => t < attack ? 0.0001 * (Math.max(0.0002, vol) / 0.0001) ** (t / attack) : Math.max(0.0002, vol) * (0.0001 / Math.max(0.0002, vol)) ** ((t - attack) / (len - attack));
const glide = (a, b, p) => (a === b ? a : a * (b / a) ** Math.min(1, p));
function add({ at = 0, len, vol, bus, attack = 0.006 }, voice) { const from = Math.floor(at * RATE), n = Math.floor(len * RATE); for (let i = 0; i < n && from + i < dry.length; i++) { const t = i / RATE; const v = voice(t) * shape(t, len, vol, attack); dry[from + i] += v; send[from + i] += v * ROOM[bus]; } }
const instruments = {
  bell(x) { const { f, ratio = 3.5, bright = 2, len } = x; add(x, t => Math.sin(2 * Math.PI * f * t + (glide(f * bright, 1, t / (len * 0.45)) / (f * ratio)) * Math.sin(2 * Math.PI * f * ratio * t))); },
  tone(x) { const { f, to = f, type = "sine", len } = x; let phase = 0; add(x, t => { phase += glide(f, to, t / (len * 0.9)) / RATE; const p = phase % 1; return type === "sine" ? Math.sin(2 * Math.PI * p) : type === "square" ? (p < 0.5 ? 0.7 : -0.7) : 1 - 4 * Math.abs(p - 0.5); }); },
  air(x) { const { f, to, q = 1, len } = x; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; add(x, t => { const w = 2 * Math.PI * Math.min(0.45, glide(f, to, t / len) / RATE), a = Math.sin(w) / (2 * q), k = 1 + a; const n = noise(); const y = (a * n - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / k; x2 = x1; x1 = n; y2 = y1; y1 = y; return y; }); },
};
/** A small room: a handful of fading echoes, close enough to the web app's to sound like the same place. */
function room() { const wet = new Float64Array(dry.length); for (const [ms, g] of [[23, 0.5], [37, 0.42], [53, 0.36], [79, 0.28], [113, 0.22], [167, 0.15], [239, 0.1], [331, 0.06]]) { const d = Math.floor((ms / 1000) * RATE); for (let i = d; i < wet.length; i++) wet[i] += send[i - d] * g * 0.35; } return wet; }
function record(name, make, seconds) {
  dry = new Float64Array(Math.ceil(seconds * RATE)); send = new Float64Array(dry.length); make(); const wet = room(); let end = 0; const mix = dry.map((v, i) => { const y = Math.tanh((v + wet[i]) * 1.3); if (Math.abs(y) > 0.0015) end = i; return y; });
  const n = Math.min(mix.length, end + 200); const wav = Buffer.alloc(44 + n * 2); wav.write("RIFF", 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(mix[i] * Math.min(1, (n - i) / 200) * 32000), 44 + i * 2); writeFileSync(new URL(`${name}.wav`, out), wav); return n * 2;
}
const { CUES, VOICES } = score(instruments); let bytes = 0; const files = [];
const save = (name, make) => { bytes += record(name, make, 2.8); files.push(name); };
for (const c of CUE_NAMES) if (c === "correct") for (let i = 0; i <= 8; i++) save(`correct-${i}`, () => CUES.correct(i)); else save(c, () => CUES[c](0));
for (const [k, make] of Object.entries(VOICES)) save(`voice-${k}`, make);
writeFileSync(new URL("../src/platform/sounds.ts", import.meta.url), `// Written by scripts/sounds.mjs. Do not edit.\nexport const SOUNDS = {\n${files.map(f => `  "${f}": require("../../assets/sounds/${f}.wav"),`).join("\n")}\n} as const;\nexport type SoundName = keyof typeof SOUNDS;\n`);
console.log(`${files.length} sounds, ${Math.round(bytes / 1000)} KB`);
