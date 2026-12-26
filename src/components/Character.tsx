import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import type { Avatar } from "../../shared/avatar";
import type { Cert } from "../../shared/types";

/**
 * The ByteSized crew: a terminal bot, a shield-backed tortoise, a log-reading owl and an octopus with too many hands.
 * Each has its own silhouette. One face system gives all four the same readable moods. Everything that moves is
 * transform and opacity. Drawn on a 120 grid; under 48px only the head is shown.
 */
export type Mood = "idle" | "curious" | "focused" | "hyped" | "skeptical" | "relieved" | "encouraging" | "offline" | "proud" | "surprised";
/** What a character does while something loads: runs during a move or a sync, thinks while questions are put together, and grooves when a wait gets long. */
export type Act = "run" | "think" | "dance";
export type Feat = "hop" | "spin" | "wiggle" | "peek" | null;
const O = "#0c1a24", WHITE = "#f4fbff";
const TINT: Record<Avatar["tint"], [main: string, dark: string, light: string]> = { cyan: ["#35d0dc", "#158a96", "#a9f0f5"], cobalt: ["#6d8dff", "#3a56c4", "#c6d2ff"], phosphor: ["#3fd98a", "#1c8f58", "#b2f3d2"], amber: ["#ffb84d", "#c17d14", "#ffe1ae"], coral: ["#ff7d70", "#c14438", "#ffc9c3"] };
const ln = { stroke: O, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
type Tint = [string, string, string];

// ---------- eyes that follow the pointer ----------
const watched = new Set<HTMLElement>(); let queued = false; let px = 0, py = 0;
function aim() { queued = false; for (const el of watched) { const r = el.getBoundingClientRect(); const dx = px - r.left - r.width / 2, dy = py - r.top - r.height * 0.42; const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 160); el.style.setProperty("--lx", ((dx / d) * 3.4 * k).toFixed(2)); el.style.setProperty("--ly", ((dy / d) * 2.8 * k).toFixed(2)); } }
const follow = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!queued) { queued = true; requestAnimationFrame(aim); } };
function useGaze(on: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { const el = ref.current; if (!on || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return; if (!watched.size) window.addEventListener("pointermove", follow, { passive: true }); watched.add(el);
    return () => { watched.delete(el); if (!watched.size) window.removeEventListener("pointermove", follow); }; }, [on]);
  return ref;
}

/** Where each face sits: eye centers, height and radius, mouth center, and the color of strokes on that face. */
const FACE: Record<Avatar["kind"], { x: [number, number]; y: number; r: number; m: [number, number]; ink: string; white: string }> = {
  bot: { x: [46, 74], y: 45, r: 7, m: [60, 59], ink: "#a9f7ff", white: "#a9f7ff" }, tortoise: { x: [50, 70], y: 42, r: 7.5, m: [60, 56], ink: O, white: WHITE },
  owl: { x: [44, 76], y: 47, r: 12, m: [60, 72], ink: O, white: WHITE }, octopus: { x: [47, 73], y: 48, r: 9, m: [60, 64], ink: O, white: WHITE },
};
function Face({ kind, mood, lid }: { kind: Avatar["kind"]; mood: Mood; lid: string }) {
  const f = FACE[kind]; const screen = kind === "bot"; const [mx, my] = f.m; const [L, R] = f.x; const big = kind === "owl" ? 1.35 : 1;
  const st = { fill: "none", stroke: f.ink, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const open = (x: number, k = 1) => screen ? <rect key={x} x={x - 4.5 * k} y={f.y - 7 * k} width={9 * k} height={14 * k} rx={4 * k} fill={f.ink} className="look" />
    : <g key={x}><circle cx={x} cy={f.y} r={f.r * (k > 1 ? 1.1 : 1)} fill={f.white} stroke={O} strokeWidth={2.5} /><g className="look"><circle cx={x} cy={f.y} r={f.r * 0.56 / (k > 1 ? 1.5 : 1)} fill={O} /><circle cx={x + 1.6} cy={f.y - 2} r={f.r * 0.19} fill="#fff" /></g></g>;
  const arc = (x: number, up: boolean) => <path key={x} {...st} strokeWidth={3.6} d={up ? `M${x - 6 * big} ${f.y + 3}q${6 * big}-9 ${12 * big} 0` : `M${x - 6 * big} ${f.y - 1}q${6 * big} 7 ${12 * big} 0`} />;
  const half = (x: number) => <g key={x}>{open(x)}{screen ? <rect x={x - 8} y={f.y - 11} width="16" height="9" fill="#0f2733" /> : <path d={`M${x - f.r - 1} ${f.y}a${f.r + 1} ${f.r + 1} 0 0 1 ${2 * f.r + 2} 0z`} fill={lid} stroke={O} strokeWidth={2.5} strokeLinejoin="round" />}</g>;
  const brow = (l: number, r: number) => <g {...st} strokeWidth={3}><path d={`M${L - 7} ${f.y - f.r - 5 + l}l13 ${-l}M${R + 7} ${f.y - f.r - 5 + r}l-13 ${-r}`} /></g>;
  const [k, w] = [f.ink, 3]; const smile = <path {...st} strokeWidth={w} d={`M${mx - 6} ${my}q6 6 12 0`} />; const flat = <path {...st} strokeWidth={w} d={`M${mx - 4} ${my + 1}h8`} />; const grin = <path d={`M${mx - 8} ${my - 1}q8 3 16 0-1 10-8 10t-8-10z`} fill={k} stroke={k} strokeWidth={2} strokeLinejoin="round" />;
  const beak = kind === "owl" && <path d="M55 57q5-4 10 0l-5 9z" fill="#ffb84d" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />;
  const [eyes, mouth, blink] = ((): [ReactNode, ReactNode, boolean] => { switch (mood) {
    case "curious": return [<>{open(L)}{open(R, 1.2)}{brow(0, 5)}</>, <circle cx={mx + 2} cy={my + 1} r="2.6" fill="none" stroke={k} strokeWidth={2.6} />, true];
    case "focused": return [<>{open(L)}{open(R)}{brow(-3, -3)}</>, flat, true];
    case "hyped": return [<>{arc(L, true)}{arc(R, true)}</>, grin, false];
    case "skeptical": return [<>{half(L)}{open(R)}{brow(-2, 5)}</>, <path {...st} strokeWidth={w} d={`M${mx - 5} ${my + 2}q5-4 11-2`} />, true];
    case "relieved": return [<>{arc(L, false)}{arc(R, false)}</>, smile, false];
    case "encouraging": return [<>{open(L)}{open(R)}{brow(4, 4)}</>, smile, true];
    case "offline": return [<>{arc(L, false)}{arc(R, false)}</>, flat, false];
    case "proud": return [<>{arc(L, true)}{open(R)}</>, grin, false];
    case "surprised": return [<>{open(L, 1.25)}{open(R, 1.25)}</>, <ellipse cx={mx} cy={my + 2} rx="3.5" ry="4.5" fill={k} />, false];
    default: return [<>{open(L)}{open(R)}</>, smile, true];
  } })();
  return <>{!screen && <g fill="#ff8f8f" opacity={.5}><ellipse cx={L - 9 * big} cy={f.y + 12 * big} rx="4" ry="2.6" /><ellipse cx={R + 9 * big} cy={f.y + 12 * big} rx="4" ry="2.6" /></g>}<g className={blink ? "blink" : undefined}>{eyes}</g>{beak}{kind === "owl" ? <g transform="translate(12 14.4) scale(.8)">{mouth}</g> : mouth}</>;
}

function Head({ kind, t }: { kind: Avatar["kind"]; t: Tint }) {
  const [main, dark, light] = t;
  if (kind === "bot") return <><g className="part sway"><path d="M60 24V12" {...ln} strokeWidth={4} /><circle {...ln} cx="60" cy="9" r="5" fill={light} /><circle className="glow" cx="60" cy="9" r="2.5" fill="#fff" /></g>
    <rect {...ln} x="17" y="37" width="9" height="18" rx="4" fill={dark} /><rect {...ln} x="94" y="37" width="9" height="18" rx="4" fill={dark} /><rect {...ln} x="23" y="22" width="74" height="51" rx="12" fill={main} /><path d="M31 27h26" stroke={light} strokeWidth={3} strokeLinecap="round" />
    <rect x="31" y="31" width="58" height="35" rx="7" fill="#0f2733" stroke={O} strokeWidth={2.5} /><path className="scan" d="M34 48h52" stroke="#35d0dc" strokeWidth={2} opacity={.4} /></>;
  if (kind === "tortoise") return <path {...ln} fill="#b9d59a" d="M60 21c15 0 24 10 24 24S74 68 60 68 36 59 36 45s9-24 24-24z" />;
  if (kind === "owl") return <><g className="part"><path {...ln} fill={dark} d="M31 34 23 11q14 2 23 12zM89 34l8-23q-14 2-23 12z" /></g><path {...ln} fill={main} d="M60 18c24 0 38 13 38 31 0 20-16 33-38 33S22 69 22 49c0-18 14-31 38-31z" />
    <path d="M60 34c-10-10-32-6-32 13 0 13 9 20 18 20 8 0 14-4 14-10 0 6 6 10 14 10 9 0 18-7 18-20 0-19-22-23-32-13z" fill={light} stroke={O} strokeWidth={2} /><path d="m53 22 7 8 7-8" fill={dark} /></>;
  return <><path {...ln} fill={main} d="M60 12c24 0 38 17 38 37 0 13-5 21-10 27H32c-5-6-10-14-10-27 0-20 14-37 38-37z" /><path d="M36 30q6-9 16-11" stroke={light} strokeWidth={4} strokeLinecap="round" fill="none" /><g fill={dark}><circle cx="83" cy="27" r="4" /><circle cx="90" cy="38" r="2.6" /><circle cx="74" cy="20" r="2.4" /></g></>;
}
/** Everything below and behind the head. Arms go up when there is something to celebrate. */
function Behind({ kind, t, mood }: { kind: Avatar["kind"]; t: Tint; mood: Mood }) {
  const [main, dark, light] = t; const up = mood === "hyped" || mood === "surprised" || mood === "proud";
  const limb = (d: string, w: number, c: string, cls = "") => <g key={d} className={cls}><path d={d} fill="none" stroke={O} strokeWidth={w + 6} strokeLinecap="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" /></g>;
  if (kind === "bot") return <><g className="foot"><path {...ln} fill={O} d="M46 104h9v8h-9z" /><rect {...ln} x="38" y="108" width="19" height="8" rx="4" fill={dark} /></g><g className="foot foot-b"><path {...ln} fill={O} d="M65 104h9v8h-9z" /><rect {...ln} x="63" y="108" width="19" height="8" rx="4" fill={dark} /></g>
    {limb(up ? "M40 86Q25 82 21 68" : "M40 86Q28 90 27 100", 6, dark, "part hang")}{limb(up ? "M80 86Q95 82 99 68" : "M80 86Q92 90 93 100", 6, dark, "part hang")}<path {...ln} fill={main} d="M39 77h42l3 24q0 5-5 5H41q-5 0-5-5z" /><rect x="47" y="85" width="26" height="13" rx="3" fill="#0f2733" stroke={O} strokeWidth={2} /><path d="m51 89 4 3-4 3M58 95h8" fill="none" stroke="#3fd98a" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="glow" /></>;
  if (kind === "tortoise") return <><path {...ln} fill={dark} d="M60 26c30 0 44 17 44 42 0 27-20 42-44 48-24-6-44-21-44-48 0-25 14-42 44-42z" /><path fill={main} d="M60 33c25 0 37 13 37 34 0 22-16 35-37 41-21-6-37-19-37-41 0-21 12-34 37-34z" /><path d="M23 64l15 6M97 64l-15 6M31 92l14-9M89 92 75 83" stroke={dark} strokeWidth={3.5} strokeLinecap="round" />
    <ellipse {...ln} cx="42" cy="112" rx="10" ry="6" fill="#b9d59a" className="foot" /><ellipse {...ln} cx="78" cy="112" rx="10" ry="6" fill="#b9d59a" className="foot foot-b" /><path {...ln} fill={light} d="M60 68c12 0 18 4 18 4v14c0 12-8 19-18 23-10-4-18-11-18-23V72s6-4 18-4z" /><path d="m52 89 6 6 11-12" fill="none" stroke={dark} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    {limb(up ? "M36 80Q20 76 17 60" : "M36 82q-10 4-12 14", 9, "#b9d59a", "part hang")}{limb(up ? "M84 80q16-4 19-20" : "M84 82q10 4 12 14", 9, "#b9d59a", "part hang")}</>;
  if (kind === "owl") return <><path d="M50 108v9M46 117h8" stroke="#c17d14" strokeWidth={4} strokeLinecap="round" className="foot" /><path d="M70 108v9M66 117h8" stroke="#c17d14" strokeWidth={4} strokeLinecap="round" className="foot foot-b" /><path {...ln} fill={main} d="M60 66c22 0 32 14 32 28 0 13-12 20-32 20s-32-7-32-20c0-14 10-28 32-28z" /><path fill={light} d="M60 78c13 0 18 8 18 16 0 9-7 14-18 14s-18-5-18-14c0-8 5-16 18-16z" /><path d="m50 88 4 3 4-3m4 0 4 3 4-3M54 97l6 4 6-4" fill="none" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
    <g className="part sway"><path {...ln} fill={dark} d={up ? "M32 88Q12 80 8 58q18 4 28 16z" : "M31 82q-13 10-9 27 12-3 16-15z"} /></g><g className="part sway sway-b"><path {...ln} fill={dark} d={up ? "M88 88q20-8 24-30-18 4-28 16z" : "M89 82q13 10 9 27-12-3-16-15z"} /></g></>;
  return <>{limb("M38 74Q18 84 22 104q2 8 9 4", 9, dark, "part sway sway-b")}{limb("M82 74q20 10 16 30-2 8-9 4", 9, dark, "part sway sway-b")}{limb(up ? "M34 70Q12 70 8 50" : "M34 72Q10 74 9 92", 9, main, "part sway")}{limb(up ? "M86 70q22 0 26-20" : "M86 72q24 2 25 20", 9, main, "part sway")}{limb("M48 76q-8 16-3 34", 10, main, "part sway sway-b")}{limb("M72 76q8 16 3 34", 10, main, "part sway sway-b")}{limb("M60 76v36", 10, main)}<g fill={light}><circle cx="60" cy="96" r="2.4" /><circle cx="60" cy="105" r="2.2" /><circle cx="46" cy="97" r="2.2" /><circle cx="74" cy="97" r="2.2" /></g></>;
}
const Eyewear = ({ kind, on, c }: { kind: Avatar["eyewear"]; on: Avatar["kind"]; c: string }) => { const f = FACE[on]; const [L, R] = f.x; const r = Math.max(10, f.r + 2.5);
  if (kind === "glasses") return <g fill="none" stroke={on === "bot" ? "#e2ebf2" : O} strokeWidth={3}><circle cx={L} cy={f.y} r={r} fill="#fff" fillOpacity={.14} /><circle cx={R} cy={f.y} r={r} fill="#fff" fillOpacity={.14} /><path d={`M${L + r} ${f.y - 1}h${R - L - 2 * r}`} /></g>;
  if (kind === "visor") return <g><path {...ln} fill={c} fillOpacity={.45} d={`M${L - r - 5} ${f.y - r}h${R - L + 2 * r + 10}l-3 ${1.6 * r}q-2 5-8 5H${L - r + 6}q-6 0-8-5z`} /><path d={`M${L - r + 3} ${f.y - r + 5}l-1 9`} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={.8} /></g>;
  return null; };
/** How high and wide each head is, so a cap or headset sits right on all four. */
const TOP: Record<Avatar["kind"], [y: number, half: number, ear: number]> = { bot: [23, 36, 46], tortoise: [22, 24, 45], owl: [20, 37, 50], octopus: [14, 36, 48] };
function Gear({ kind, on, c }: { kind: Avatar["gear"]; on: Avatar["kind"]; c: string }) {
  const [y, w, ear] = TOP[on]; const arc = `M${60 - w - 2} ${ear}C${60 - w - 2} ${y - 14} ${60 + w + 2} ${y - 14} ${60 + w + 2} ${ear}`;
  if (kind === "headset") return <g><path d={arc} fill="none" stroke={O} strokeWidth={8} /><path d={arc} fill="none" stroke={c} strokeWidth={3} /><rect {...ln} x={60 - w - 10} y={ear - 9} width="13" height="20" rx="6" fill={c} /><rect {...ln} x={60 + w - 3} y={ear - 9} width="13" height="20" rx="6" fill={c} /><path d={`M${60 + w + 3} ${ear + 11}q-2 14-16 14`} fill="none" {...ln} /><circle cx={60 + w - 14} cy={ear + 25} r="3.4" fill={O} /></g>;
  if (kind === "cap") return <g><path {...ln} fill={c} d={`M${60 - w * 0.8} ${y + 9}Q${60 - w * 0.7} ${y - 13} 60 ${y - 13}T${60 + w * 0.8} ${y + 9}Q60 ${y} ${60 - w * 0.8} ${y + 9}z`} /><path {...ln} fill={c} d={`M62 ${y + 3}q26-2 ${w + 10} 9-20-1-${w + 8}-3z`} /></g>;
  return null;
}
function Prop({ mood }: { mood: Mood }) {
  if (mood === "focused") return <g className="part hang"><path d="m99 106 8 9" stroke={O} strokeWidth={7} strokeLinecap="round" /><circle {...ln} cx="92" cy="98" r="10" fill="#d6f7fb" fillOpacity={.92} /><path d="M87 96q2-5 6-5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "hyped" || mood === "proud") return <g className="burst-lines" strokeLinecap="round" strokeWidth={4.5}><path d="m10 34 6 4" stroke="#ffb84d" /><path d="m25 6 3 7" stroke="#ff7d70" /><path d="m110 34-6 4" stroke="#3fd98a" /><path d="m95 6-3 7" stroke="#35d0dc" /><circle cx="5" cy="50" r="2.6" fill="#3fd98a" /><circle cx="115" cy="50" r="2.6" fill="#ffb84d" /></g>;
  if (mood === "offline") return <g className="part float"><path {...ln} fill="#fff" d="M84 112a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 2 19z" /><path d="m88 97 16 12" stroke={O} strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "skeptical" || mood === "curious") return <g className="float" fontFamily="IBM Plex Sans Condensed, system-ui, sans-serif" fontWeight={700} fontSize="22"><text x="101" y="24" fill={mood === "curious" ? "#35d0dc" : "#ffb84d"} stroke={O} strokeWidth={4} paintOrder="stroke">?</text></g>;
  if (mood === "relieved") return <path className="float" d="M103 24q5 7 0 11-6-3 0-11z" fill="#8fdcff" stroke={O} strokeWidth={2.4} />;
  return null;
}

/** Frames are earned in weekly quests. They sit on the backdrop's edge, behind the character. */
function Frame({ kind, small }: { kind: Avatar["frame"]; small: boolean }) {
  if (!kind || kind === "none") return null; const y = small ? 50 : 64, r = small ? 47 : 52; const at = (deg: number, d = r) => [60 + d * Math.cos((deg * Math.PI) / 180), y + d * Math.sin((deg * Math.PI) / 180)] as const;
  const arc = (a: number, b: number, d = r) => { const [x1, y1] = at(a, d), [x2, y2] = at(b, d); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${d} ${d} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  const st = { fill: "none", strokeWidth: small ? 6 : 4, strokeLinecap: "round" } as const;
  if (kind === "ring") return <circle {...st} cx="60" cy={y} r={r} stroke="#35d0dc" />;
  if (kind === "circuit") return <g>{[0, 60, 120, 180, 240, 300].map(a => <path key={a} {...st} d={arc(a + 9, a + 51)} stroke="#3fd98a" />)}{[0, 60, 120, 180, 240, 300].map(a => { const [x, z] = at(a); return <circle key={a} cx={x} cy={z} r={small ? 5 : 4} fill="#3fd98a" stroke={O} strokeWidth={1.5} />; })}</g>;
  if (kind === "crest") return <g><circle {...st} cx="60" cy={y} r={r} stroke="#ffb84d" /><circle {...st} cx="60" cy={y} r={r - 6} strokeWidth={1.8} stroke="#ffe1ae" />{[30, 150, 210, 330].map(a => { const [x, z] = at(a); return <path key={a} transform={`rotate(45 ${x} ${z})`} d={`M${x - 4.5} ${z - 4.5}h9v9h-9z`} fill="#ffb84d" stroke={O} strokeWidth={1.8} />; })}</g>;
  return <g>{(["#35d0dc", "#6d8dff", "#ff7d70", "#ffb84d", "#3fd98a"] as const).map((c, i) => <path key={c} {...st} strokeWidth={small ? 7 : 5.5} d={arc(i * 72 - 86, i * 72 - 22)} stroke={c} />)}<circle {...st} cx="60" cy={y} r={r - 6} strokeWidth={1.4} strokeDasharray="2 6" stroke="#f4fbff" /></g>;
}

/** The scenery of an act: ground ticks and speed lines, thought nodes, or a beat. */
function Scene({ act }: { act: Act }) {
  if (act === "run") return <g strokeLinecap="round" fill="none"><g className="stroke-edge" strokeWidth={3}>{[0, 1, 2, 3].map(i => <path key={i} d="M56 119h9" className="tick" style={{ animationDelay: `${i * -0.2}s` }} />)}</g><g stroke="#35d0dc" strokeWidth={3}>{[44, 66, 88].map((y, i) => <path key={y} d={`M4 ${y}h${14 - i * 3}`} className="dash" style={{ animationDelay: `${i * -0.23}s` }} />)}</g></g>;
  if (act === "think") return <g stroke={O} strokeWidth={2}>{([[98, 30, 4.5], [107, 17, 6], [117, 0, 8]] as const).map(([x, y, r], i) => <circle key={x} cx={x} cy={y} r={r} fill={["#35d0dc", "#6d8dff", "#3fd98a"][i]} className="thought" style={{ animationDelay: `${i * 0.24}s` }} />)}</g>;
  return <g className="beat" fill="none" stroke="#ffb84d" strokeWidth={3} strokeLinecap="round"><path d="M103 26V11l10-3v14" /><circle cx="100" cy="26" r="3" fill="#ffb84d" /><circle cx="110" cy="22" r="3" fill="#ffb84d" /></g>;
}

/** Decorative by default. Pass a label only where the character says something the text does not. */
export default function Character({ look, mood = "idle", size = 96, label, feat = null, act, turn = 0, style }: { act?: Act; /** Which of its two dances a character does. */ turn?: number; look: Avatar; mood?: Mood; size?: number; label?: string; feat?: Feat; style?: CSSProperties }) {
  const small = size < 48; const t = TINT[look.tint]; const ref = useGaze(!small); const c = look.tint === "amber" ? TINT.cobalt[0] : TINT.amber[0]; // gear always stands out from the body
  return <span ref={ref} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-mood={mood} style={{ width: size, height: size, ...style }} className="relative inline-block shrink-0">
    <svg viewBox={small ? "10 0 100 100" : "0 0 120 120"} width={size} height={size} focusable="false" className={`block overflow-visible ${small ? "" : `rig mood-${mood}`} ${feat ? `feat-${feat}` : ""} ${act ? `act-${act} act-${look.kind}${turn % 2 ? " act-alt" : ""}` : ""}`}>
      {/* The backdrop keeps every character legible on every surface, in both themes. */}
      <circle cx="60" cy={small ? 50 : 64} r={small ? 50 : 52} className="fill-stage" /><Frame kind={look.frame} small={small} />{!small && <ellipse cx="60" cy="117" rx="28" ry="3" fill={O} opacity={.35} className="spot" />}
      {act && <Scene act={act} />}<g key={act ? "act" : mood} className="who">{(!small || look.kind === "tortoise") && <Behind kind={look.kind} t={t} mood={mood} />}
        <g className="head"><Head kind={look.kind} t={t} /><Face kind={look.kind} mood={mood} lid={look.kind === "tortoise" ? "#93b574" : t[1]} /><Eyewear kind={look.eyewear} on={look.kind} c={c} /><Gear kind={look.gear} on={look.kind} c={c} /></g>
        {look.gear === "badge" && <g className="part hang"><path d="m50 76 10 13 10-13" fill="none" stroke={O} strokeWidth={2.5} /><rect {...ln} strokeWidth={2.5} x="51" y="88" width="18" height="15" rx="3" fill="#fff" /><path d="M55 93h10M55 98h6" stroke={t[1]} strokeWidth={2} strokeLinecap="round" /></g>}{!small && !act && <Prop mood={mood} />}</g>
    </svg></span>;
}

/** One guide per track, so each certification has a familiar face, and things to say when tapped. */
export const HOSTS: Record<Cert, { name: string; what: string; line: string; look: Avatar; chat: string[] }> = {
  CC: { name: "Nibble", what: "terminal bot", line: "Boots fast, asks good questions, starts from the basics.", look: { kind: "bot", tint: "cyan", eyewear: "none", gear: "none" }, chat: ["Beep. That tickles.", "One byte at a time.", "Confidentiality! Integrity! Availability! Sorry, reflex.", "I dream in uptime."] },
  "SEC+": { name: "Moat", what: "shield tortoise", line: "Slow to panic. Believes every wall deserves a second wall.", look: { kind: "tortoise", tint: "phosphor", eyewear: "none", gear: "none" }, chat: ["Layers. Always layers.", "I patched before breakfast.", "No rush. Least privilege first.", "This shell is defense in depth."] },
  "CYSA+": { name: "Trace", what: "night-shift owl", line: "Reads logs for fun and notices what repeats.", look: { kind: "owl", tint: "amber", eyewear: "glasses", gear: "none" }, chat: ["Whooo logged in at 3 a.m.?", "Every sixty seconds. Suspicious.", "I blink once per alert.", "Baseline first, theory second."] },
  "PT+": { name: "Pivot", what: "octopus", line: "Eight hands, one signed scope document.", look: { kind: "octopus", tint: "coral", eyewear: "none", gear: "headset" }, chat: ["Eight arms, zero unauthorized scans.", "Is that in scope?", "I squeeze through small gaps.", "Write it down or it didn't happen."] },
};
