import type { ReactNode } from "react";
import type { Avatar } from "../avatar";
import type { Cert } from "../types";
import type { Party } from "./moves";

/**
 * The ByteSized crew: a terminal bot, a shield-backed tortoise, a log-reading owl, an octopus with too many hands, a capybara that nothing upsets,
 * a shih tzu that hears everything and a whale that listens deep. Each has its own silhouette. One face system gives all of them the same readable moods. Everything that moves is
 * transform and opacity. Drawn on a 120 grid; under 48px only the head is shown.
 * This is the drawing alone, in plain SVG elements. The web app puts them on the page as they are and moves them with CSS. The phone app
 * turns the same elements into native layers. `data-o` is the point a part turns around, for renderers without fill-box origins.
 */
export type Mood = "idle" | "curious" | "focused" | "hyped" | "skeptical" | "relieved" | "encouraging" | "offline" | "proud" | "surprised";
/** What a character does while something loads: runs during a move or a sync, thinks while questions are put together, grooves when a wait gets long, and celebrates right answers and finished levels in its own way (moves.ts). */
export type Act = "run" | "think" | "dance" | Party;
export type Feat = "hop" | "spin" | "wiggle" | "peek" | null;
export const O = "#0c1a24"; const WHITE = "#f4fbff";
export const TINT: Record<Avatar["tint"], [main: string, dark: string, light: string]> = { cyan: ["#35d0dc", "#158a96", "#a9f0f5"], cobalt: ["#6d8dff", "#3a56c4", "#c6d2ff"], phosphor: ["#3fd98a", "#1c8f58", "#b2f3d2"], amber: ["#ffb84d", "#c17d14", "#ffe1ae"], coral: ["#ff7d70", "#c14438", "#ffc9c3"] };
export const ln = { stroke: O, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export type Tint = [string, string, string];

/** Where each face sits: eye centers, height and radius, mouth center, and the color of strokes on that face. */
const FACE: Record<Avatar["kind"], { x: [number, number]; y: number; r: number; m: [number, number]; ink: string; white: string; /** Square eyes, for the one that swam in from an old game. */ square?: boolean; /** Shuts its eyes when nothing is going on. */ sleepy?: boolean }> = {
  bot: { x: [46, 74], y: 45, r: 7, m: [60, 59], ink: "#a9f7ff", white: "#a9f7ff" }, tortoise: { x: [50, 70], y: 42, r: 7.5, m: [60, 56], ink: O, white: WHITE },
  owl: { x: [44, 76], y: 47, r: 12, m: [60, 72], ink: O, white: WHITE }, octopus: { x: [47, 73], y: 48, r: 9, m: [60, 64], ink: O, white: WHITE },
  capybara: { x: [37, 83], y: 43, r: 7, m: [60, 66], ink: "#3a2013", white: WHITE, sleepy: true }, shihtzu: { x: [44, 76], y: 47, r: 8, m: [60, 66], ink: "#2a1a14", white: "#5b3a29" }, whale: { x: [47, 73], y: 50, r: 8, m: [60, 66], ink: O, white: WHITE, square: true },
};
export function Face({ kind, mood, lid }: { kind: Avatar["kind"]; mood: Mood; lid: string }) {
  const f = FACE[kind]; const screen = kind === "bot"; const [mx, my] = f.m; const [L, R] = f.x; const big = kind === "owl" ? 1.35 : 1;
  const st = { fill: "none", stroke: f.ink, strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const open = (x: number, k = 1) => screen ? <rect key={x} x={x - 4.5 * k} y={f.y - 7 * k} width={9 * k} height={14 * k} rx={4 * k} fill={f.ink} className="look" />
    : f.square ? <g key={x}><rect x={x - f.r * k} y={f.y - f.r * k} width={2 * f.r * k} height={2 * f.r * k} rx="2.5" fill={f.white} stroke={O} strokeWidth={2.5} /><g className="look"><rect x={x - 4} y={f.y - 4} width="8" height="8" rx="1" fill={O} /><rect x={x + 0.6} y={f.y - 3} width="2.6" height="2.6" fill="#fff" /></g></g>
    : kind === "shihtzu" ? <g key={x}><circle cx={x} cy={f.y} r={f.r * (k > 1 ? 1.1 : 1)} fill={f.white} stroke={O} strokeWidth={2.5} /><g className="look"><circle cx={x} cy={f.y} r={f.r * 0.62} fill={O} /><circle cx={x + 2} cy={f.y - 2.6} r="2.5" fill="#fff" /><circle cx={x - 2.2} cy={f.y + 2.4} r="1.2" fill="#fff" /></g></g>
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
    default: return f.sleepy ? [<>{arc(L, false)}{arc(R, false)}</>, smile, false] : [<>{open(L)}{open(R)}</>, smile, true];
  } })();
  return <>{!screen && <g fill="#ff8f8f" opacity={.5}><ellipse cx={L - 9 * big} cy={f.y + 12 * big} rx="4" ry="2.6" /><ellipse cx={R + 9 * big} cy={f.y + 12 * big} rx="4" ry="2.6" /></g>}<g className={blink ? "blink" : undefined}>{eyes}</g>{beak}{kind === "owl" ? <g transform="translate(12 14.4) scale(.8)">{mouth}</g> : mouth}</>;
}

const FUR = "#c98a54", PAW = "#6d452c", COAT = "#fdf5e8", TAN = "#c98f58", SEA = "#8ea4b8";
/** A heavy lid matches the skin around it. */
const LID: Partial<Record<Avatar["kind"], string>> = { tortoise: "#93b574", capybara: "#a96f40", shihtzu: "#a97342", whale: "#6d8499" };
export function Head({ kind, t }: { kind: Avatar["kind"]; t: Tint }) {
  const [main, dark, light] = t;
  if (kind === "bot") return <><g className="part sway"><path d="M60 24V12" {...ln} strokeWidth={4} /><circle {...ln} cx="60" cy="9" r="5" fill={light} /><circle className="glow" cx="60" cy="9" r="2.5" fill="#fff" /></g>
    <rect {...ln} x="17" y="37" width="9" height="18" rx="4" fill={dark} /><rect {...ln} x="94" y="37" width="9" height="18" rx="4" fill={dark} /><rect {...ln} x="23" y="22" width="74" height="51" rx="12" fill={main} /><path d="M31 27h26" stroke={light} strokeWidth={3} strokeLinecap="round" />
    <rect x="31" y="31" width="58" height="35" rx="7" fill="#0f2733" stroke={O} strokeWidth={2.5} /><path className="scan" d="M34 48h52" stroke="#35d0dc" strokeWidth={2} opacity={.4} /></>;
  if (kind === "tortoise") return <path {...ln} fill="#b9d59a" d="M60 21c15 0 24 10 24 24S74 68 60 68 36 59 36 45s9-24 24-24z" />;
  if (kind === "owl") return <><g className="part"><path {...ln} fill={dark} d="M31 34 23 11q14 2 23 12zM89 34l8-23q-14 2-23 12z" /></g><path {...ln} fill={main} d="M60 18c24 0 38 13 38 31 0 20-16 33-38 33S22 69 22 49c0-18 14-31 38-31z" />
    <path d="M60 34c-10-10-32-6-32 13 0 13 9 20 18 20 8 0 14-4 14-10 0 6 6 10 14 10 9 0 18-7 18-20 0-19-22-23-32-13z" fill={light} stroke={O} strokeWidth={2} /><path d="m53 22 7 8 7-8" fill={dark} /></>;
  if (kind === "capybara") return <><g><circle {...ln} cx="31" cy="27" r="8" fill={PAW} /><circle {...ln} cx="89" cy="27" r="8" fill={PAW} /><circle cx="31.5" cy="28" r="3.4" fill="#8a5a3a" /><circle cx="88.5" cy="28" r="3.4" fill="#8a5a3a" /></g>
    <path {...ln} fill={FUR} d="M60 20c24 0 38 10 38 29 0 19-14 29-38 29S22 68 22 49c0-19 14-29 38-29z" /><path d="M42 27q8-4 17-4M53 32l3-5M61 31l3-5M69 32l2-4" stroke="#e8b27c" strokeWidth={3} strokeLinecap="round" fill="none" />
    <path d="M60 42c16 0 24 6 24 17 0 12-9 17-24 17s-24-5-24-17c0-11 8-17 24-17z" fill="#8f5d3c" stroke={O} strokeWidth={2.4} /><ellipse cx="50.5" cy="52" rx="3.6" ry="2.8" fill="#3a2013" /><ellipse cx="69.5" cy="52" rx="3.6" ry="2.8" fill="#3a2013" /><path d="M60 57v6" stroke="#3a2013" strokeWidth={2.4} strokeLinecap="round" /></>;
  if (kind === "shihtzu") return <><path {...ln} fill={COAT} d="M60 15q8-1 12 3 9 0 13 7 8 4 8 13 5 7 1 14 2 9-7 13-3 9-13 9-6 6-14 4-8 2-14-4-10 0-13-9-9-4-7-13-4-7 1-14 0-9 8-13 4-7 13-7 4-4 12-3z" />
    <path fill={TAN} d="M34 37q4-13 17-13 5 6 3 17-1 14-11 16-12 0-9-20zM86 37q-4-13-17-13-5 6-3 17 1 14 11 16 12 0 9-20z" />
    <path {...ln} strokeWidth={2.4} fill={COAT} d="M50 22q-3-10 5-14 0 5 4 6 1-7 8-8-2 5 1 8 4-3 8-1-5 2-5 9-10 4-21 0z" /><g className="part drape"><path {...ln} fill={TAN} d="M33 26q-14-3-20 11-7 15-1 27 3 6 6 2 1 7 6 4 5 1 5-6 4-9 4-21z" /><path fill="#54403a" d="M11.5 50q-1 8 1.5 13 3 5 6 0 1 7 5 5 4 0 4-6 1-4 1.5-9-10 2-18-3z" /></g><g className="part drape"><path {...ln} fill={TAN} d="M87 26q14-3 20 11 7 15 1 27-3 6-6 2-1 7-6 4-5 1-5-6-4-9-4-21z" /><path fill="#54403a" d="M108.5 50q1 8-1.5 13-3 5-6 0-1 7-5 5-4 0-4-6-1-4-1.5-9 10 2 18-3z" /></g>
    <path fill="#fff" stroke="#d9c9b4" strokeWidth={2} strokeLinejoin="round" d="M60 53q8-4 15 2 8 1 7 9 4 6-3 9 0 7-7 7-2 6-7 4-5 5-10 0-5 2-7-4-7 0-7-7-7-3-3-9-1-8 7-9 7-6 15-2z" /><path d="M54 56q6-4 12 0-1 6-6 6.5-5-.5-6-6.5z" fill={O} stroke={O} strokeWidth={2} strokeLinejoin="round" /><path d="M57 57.5q2-1.5 4-1" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" fill="none" /></>;
  if (kind === "whale") return <><g className="part sway"><path d="M60 27V17q0-7-8-7-6 0-7 5M60 17q0-7 8-7 6 0 7 5" fill="none" stroke={O} strokeWidth={7.5} strokeLinecap="round" /><path d="M60 27V17q0-7-8-7-6 0-7 5M60 17q0-7 8-7 6 0 7 5" fill="none" stroke="#a9e6f7" strokeWidth={3.4} strokeLinecap="round" /></g>
    <path {...ln} fill={SEA} d="M46 24h28q24 3 28 28v24q-2 30-30 34H48Q20 106 18 76V52q4-25 28-28z" /><path d="M31 41q5-9 15-10" stroke="#c9d8e6" strokeWidth={4.5} strokeLinecap="round" fill="none" /><g fill="#6d8499"><rect x="84" y="36" width="6" height="6" rx="1.5" /><rect x="91" y="46" width="4" height="4" rx="1" /></g>
    <path fill="#e9f1f7" stroke={O} strokeWidth={2.6} strokeLinejoin="round" d="M19.5 77q40 14 81 0-2 28-29 31.5H48.5Q22 105 19.5 77z" /><path d="M36 85l3 17M48 87l1.5 19M60 88v19M72 87l-1.5 19M84 85l-3 17" stroke="#a9bccd" strokeWidth={3} strokeLinecap="round" /></>;
  return <><path {...ln} fill={main} d="M60 12c24 0 38 17 38 37 0 13-5 21-10 27H32c-5-6-10-14-10-27 0-20 14-37 38-37z" /><path d="M36 30q6-9 16-11" stroke={light} strokeWidth={4} strokeLinecap="round" fill="none" /><g fill={dark}><circle cx="83" cy="27" r="4" /><circle cx="90" cy="38" r="2.6" /><circle cx="74" cy="20" r="2.4" /></g></>;
}
/** Everything below and behind the head. Arms go up when there is something to celebrate. */
export function Behind({ kind, t, mood }: { kind: Avatar["kind"]; t: Tint; mood: Mood }) {
  const [main, dark, light] = t; const up = mood === "hyped" || mood === "surprised" || mood === "proud";
  const armL = up ? "part hang raise" : "part hang", armR = up ? "part hang raise raise-b" : "part hang"; const limb = (d: string, w: number, c: string, cls = "") => <g key={d} className={cls}><path d={d} fill="none" stroke={O} strokeWidth={w + 6} strokeLinecap="round" /><path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" /></g>;
  if (kind === "bot") return <><g className="foot"><path {...ln} fill={O} d="M46 104h9v8h-9z" /><rect {...ln} x="38" y="108" width="19" height="8" rx="4" fill={dark} /></g><g className="foot foot-b"><path {...ln} fill={O} d="M65 104h9v8h-9z" /><rect {...ln} x="63" y="108" width="19" height="8" rx="4" fill={dark} /></g>
    {limb(up ? "M40 86Q25 82 21 68" : "M40 86Q28 90 27 100", 6, dark, armL)}{limb(up ? "M80 86Q95 82 99 68" : "M80 86Q92 90 93 100", 6, dark, armR)}<path {...ln} fill={main} d="M39 77h42l3 24q0 5-5 5H41q-5 0-5-5z" /><rect x="47" y="85" width="26" height="13" rx="3" fill="#0f2733" stroke={O} strokeWidth={2} /><path d="m51 89 4 3-4 3M58 95h8" fill="none" stroke="#3fd98a" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="glow" /></>;
  if (kind === "tortoise") return <><path {...ln} fill={dark} d="M60 26c30 0 44 17 44 42 0 27-20 42-44 48-24-6-44-21-44-48 0-25 14-42 44-42z" /><path fill={main} d="M60 33c25 0 37 13 37 34 0 22-16 35-37 41-21-6-37-19-37-41 0-21 12-34 37-34z" /><path d="M23 64l15 6M97 64l-15 6M31 92l14-9M89 92 75 83" stroke={dark} strokeWidth={3.5} strokeLinecap="round" />
    <ellipse {...ln} cx="42" cy="112" rx="10" ry="6" fill="#b9d59a" className="foot" /><ellipse {...ln} cx="78" cy="112" rx="10" ry="6" fill="#b9d59a" className="foot foot-b" /><path {...ln} fill={light} d="M60 68c12 0 18 4 18 4v14c0 12-8 19-18 23-10-4-18-11-18-23V72s6-4 18-4z" /><path d="m52 89 6 6 11-12" fill="none" stroke={dark} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    {limb(up ? "M36 80Q20 76 17 60" : "M36 82q-10 4-12 14", 9, "#b9d59a", armL)}{limb(up ? "M84 80q16-4 19-20" : "M84 82q10 4 12 14", 9, "#b9d59a", armR)}</>;
  if (kind === "owl") return <><path d="M50 108v9M46 117h8" stroke="#c17d14" strokeWidth={4} strokeLinecap="round" className="foot" /><path d="M70 108v9M66 117h8" stroke="#c17d14" strokeWidth={4} strokeLinecap="round" className="foot foot-b" /><path {...ln} fill={main} d="M60 66c22 0 32 14 32 28 0 13-12 20-32 20s-32-7-32-20c0-14 10-28 32-28z" /><path fill={light} d="M60 78c13 0 18 8 18 16 0 9-7 14-18 14s-18-5-18-14c0-8 5-16 18-16z" /><path d="m50 88 4 3 4-3m4 0 4 3 4-3M54 97l6 4 6-4" fill="none" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
    <g className="part sway"><path {...ln} fill={dark} d={up ? "M32 88Q12 80 8 58q18 4 28 16z" : "M31 82q-13 10-9 27 12-3 16-15z"} /></g><g className="part sway sway-b"><path {...ln} fill={dark} d={up ? "M88 88q20-8 24-30-18 4-28 16z" : "M89 82q13 10 9 27-12-3-16-15z"} /></g></>;
  if (kind === "capybara") return <><path {...ln} fill={main} d="M34 72h52q12 6 12 22 0 14-9 16H31q-9-2-9-16 0-16 12-22z" /><path d="M29 84q-3 8 0 17M91 84q3 8 0 17" stroke={light} strokeWidth={3} strokeLinecap="round" fill="none" /><ellipse {...ln} cx="47" cy="113" rx="11" ry="5.5" fill={PAW} className="foot" /><ellipse {...ln} cx="73" cy="113" rx="11" ry="5.5" fill={PAW} className="foot foot-b" />
    <path {...ln} fill={FUR} d="M60 66c20 0 27 13 27 26 0 14-10 20-27 20s-27-6-27-20c0-13 7-26 27-26z" /><path fill="#e8bd8e" d="M60 82c11 0 16 6 16 14s-6 12-16 12-16-4-16-12 5-14 16-14z" /><path d="M43 74q-4 12-1 24M77 74q4 12 1 24" fill="none" stroke={O} strokeWidth={9} strokeLinecap="round" /><path d="M43 74q-4 12-1 24M77 74q4 12 1 24" fill="none" stroke={main} strokeWidth={4.5} strokeLinecap="round" />
    {limb(up ? "M36 86Q20 80 16 64" : "M37 86q-9 4-9 13", 9, PAW, armL)}{limb(up ? "M84 86q16-6 20-22" : "M83 86q9 4 9 13", 9, PAW, armR)}</>;
  if (kind === "shihtzu") return <><g className="part sway"><path {...ln} fill={COAT} d="M82 104q22 0 24-16 1-13-10-14 6-6 13 1 9 10 2 24-8 15-29 14z" /><path fill={TAN} d="M97 76q7-3 10 2 5 7 3 15-3-11-13-17z" /></g><ellipse {...ln} cx="46" cy="113" rx="10" ry="5.5" fill={COAT} className="foot" /><ellipse {...ln} cx="74" cy="113" rx="10" ry="5.5" fill={COAT} className="foot foot-b" />
    <path {...ln} fill={COAT} d="M60 68c18 0 26 12 27 24 2 8-3 12-7 13-5 6-12 4-20 5-8-1-15 1-20-5-4-1-9-5-7-13 1-12 9-24 27-24z" />{limb(up ? "M37 82Q22 78 17 62" : "M38 84q-9 4-9 14", 9, COAT, armL)}{limb(up ? "M83 82q15-4 20-20" : "M82 84q9 4 9 14", 9, COAT, armR)}
    <path {...ln} fill={main} d="M37 76q23 12 46 0l3 7q-9 5-15 7l-11 14-11-14q-6-2-15-7z" /><path d="m54 91 3 3m3-6 3 3m-14-5 2 2m18-1 2 2" stroke={light} strokeWidth={3} strokeLinecap="round" /></>;
  if (kind === "whale") return <><g className="part sway"><path d="M34 104Q8 104 11 74" fill="none" stroke={O} strokeWidth={17} strokeLinecap="round" /><path d="M34 104Q8 104 11 74" fill="none" stroke={SEA} strokeWidth={11} strokeLinecap="round" /><path {...ln} fill={main} d="M11 74Q-7 72-6 52q11 0 15 9 3-10 14-12 4 18-12 25z" /></g>
    <ellipse {...ln} cx="46" cy="113" rx="10" ry="5" fill={dark} className="foot" /><ellipse {...ln} cx="74" cy="113" rx="10" ry="5" fill={dark} className="foot foot-b" /></>;
  return <>{limb("M38 74Q18 84 22 104q2 8 9 4", 9, dark, "part sway sway-b")}{limb("M82 74q20 10 16 30-2 8-9 4", 9, dark, "part sway sway-b")}{limb(up ? "M34 70Q12 70 8 50" : "M34 72Q10 74 9 92", 9, main, "part sway")}{limb(up ? "M86 70q22 0 26-20" : "M86 72q24 2 25 20", 9, main, "part sway")}{limb("M48 76q-8 16-3 34", 10, main, "part sway sway-b")}{limb("M72 76q8 16 3 34", 10, main, "part sway sway-b")}{limb("M60 76v36", 10, main)}<g fill={light}><circle cx="60" cy="96" r="2.4" /><circle cx="60" cy="105" r="2.2" /><circle cx="46" cy="97" r="2.2" /><circle cx="74" cy="97" r="2.2" /></g></>;
}
export const Eyewear = ({ kind, on, c }: { kind: Avatar["eyewear"]; on: Avatar["kind"]; c: string }) => { const f = FACE[on]; const [L, R] = f.x; const r = Math.max(10, f.r + 2.5);
  if (kind === "glasses") return <g fill="none" stroke={on === "bot" ? "#e2ebf2" : O} strokeWidth={3}><circle cx={L} cy={f.y} r={r} fill="#fff" fillOpacity={.14} /><circle cx={R} cy={f.y} r={r} fill="#fff" fillOpacity={.14} /><path d={`M${L + r} ${f.y - 1}h${R - L - 2 * r}`} /></g>;
  if (kind === "terminal") return <g><path d={`M${L + r} ${f.y - 2}h${R - L - 2 * r}`} stroke={O} strokeWidth={4} />{[L, R].map(x => <rect key={x} {...ln} x={x - r} y={f.y - r * 0.85} width={2 * r} height={1.7 * r} rx="3.5" fill="#0f2733" fillOpacity={.93} />)}<path d={`m${L - 5} ${f.y - 4} 4.5 4-4.5 4M${L + 1.5} ${f.y + 4}h4.5M${R - 5} ${f.y - 3}h9M${R - 5} ${f.y + 2}h5`} fill="none" stroke="#3fd98a" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></g>;
  if (kind === "shades") return <g><path d={`M${L - r - 2} ${f.y - r * 0.55}H${R + r + 2}`} stroke={O} strokeWidth={6} strokeLinecap="round" />{[L, R].map(x => <path key={x} {...ln} fill="#101a22" d={`M${x - r - 1} ${f.y - r * 0.7}h${2 * r + 2}v${r * 0.5}q0 ${r * 1.1} ${-r - 1} ${r * 1.1}t${-r - 1}-${r * 1.1}z`} />)}<path d={`M${L - 5} ${f.y - 2}l5-3M${R - 5} ${f.y - 2}l5-3`} stroke={c} strokeWidth={3} strokeLinecap="round" /></g>;
  if (kind === "monocle") return <g><path d={`M${R + r - 2} ${f.y + 5}q5 9 1 18`} fill="none" stroke={O} strokeWidth={2.4} strokeLinecap="round" /><circle cx={R} cy={f.y} r={r + 1.5} fill="#35d0dc" fillOpacity={.22} stroke={O} strokeWidth={6} /><circle cx={R} cy={f.y} r={r + 1.5} fill="none" stroke={c} strokeWidth={2.8} /><path d={`M${R} ${f.y - r - 4}v5M${R} ${f.y + r - 1}v5M${R + r - 1} ${f.y}h5M${R - r - 4} ${f.y}h5`} stroke={c} strokeWidth={2.4} strokeLinecap="round" /></g>;
  if (kind === "visor") return <g><path {...ln} fill={c} fillOpacity={.45} d={`M${L - r - 5} ${f.y - r}h${R - L + 2 * r + 10}l-3 ${1.6 * r}q-2 5-8 5H${L - r + 6}q-6 0-8-5z`} /><path d={`M${L - r + 3} ${f.y - r + 5}l-1 9`} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={.8} /></g>;
  return null; };
/** How high and wide each head is, so what is worn on it sits right on everyone. */
const TOP: Record<Avatar["kind"], [y: number, half: number, ear: number]> = { bot: [23, 36, 46], tortoise: [22, 24, 45], owl: [20, 37, 50], octopus: [14, 36, 48], capybara: [21, 34, 46], shihtzu: [17, 33, 47], whale: [25, 38, 54] };
/** Where a neck is, or would be, and where the left hand is, down and up. */
const NECKS: Record<Avatar["kind"], [y: number, half: number]> = { bot: [76, 23], tortoise: [72, 20], owl: [84, 27], octopus: [79, 26], capybara: [79, 26], shihtzu: [80, 25], whale: [92, 36] };
const HAND: Record<Avatar["kind"], [down: [number, number], up: [number, number]]> = { bot: [[25, 100], [20, 68]], tortoise: [[24, 97], [17, 60]], owl: [[20, 104], [10, 62]], octopus: [[11, 94], [9, 52]], capybara: [[26, 101], [16, 64]], shihtzu: [[27, 100], [17, 62]], whale: [[14, 101], [10, 84]] };
export function Gear({ kind, on, c }: { kind: Avatar["gear"]; on: Avatar["kind"]; c: string }) {
  const [y, w, ear] = TOP[on]; const arc = `M${60 - w - 2} ${ear}C${60 - w - 2} ${y - 14} ${60 + w + 2} ${y - 14} ${60 + w + 2} ${ear}`;
  if (kind === "headset") return <g><path d={arc} fill="none" stroke={O} strokeWidth={8} /><path d={arc} fill="none" stroke={c} strokeWidth={3} /><rect {...ln} x={60 - w - 10} y={ear - 9} width="13" height="20" rx="6" fill={c} /><rect {...ln} x={60 + w - 3} y={ear - 9} width="13" height="20" rx="6" fill={c} /><path d={`M${60 + w + 3} ${ear + 11}q-2 14-16 14`} fill="none" {...ln} /><circle cx={60 + w - 14} cy={ear + 25} r="3.4" fill={O} /></g>;
  if (kind === "cap") return <g><path {...ln} fill={c} d={`M${60 - w * 0.8} ${y + 9}Q${60 - w * 0.7} ${y - 13} 60 ${y - 13}T${60 + w * 0.8} ${y + 9}Q60 ${y} ${60 - w * 0.8} ${y + 9}z`} /><path {...ln} fill={c} d={`M62 ${y + 3}q26-2 ${w + 10} 9-20-1-${w + 8}-3z`} /><path d={`M${60 - 7} ${y - 5}h14v6h-14z`} fill="#0f2733" stroke={O} strokeWidth={2} strokeLinejoin="round" /><path d={`M${60 - 4} ${y - 2}h4M${60 + 2} ${y - 2}h2`} stroke="#3fd98a" strokeWidth={2} strokeLinecap="round" /></g>;
  if (kind === "beanie") { const b = w * 0.86; return <g><circle {...ln} cx="60" cy={y - 17.5} r="5.5" fill="#fff" /><path {...ln} fill={c} d={`M${60 - b} ${y + 6}Q${60 - b} ${y - 17} 60 ${y - 17}T${60 + b} ${y + 6}z`} /><path d={`M${60 - b * 0.45} ${y - 8}v10M60 ${y - 12}v12M${60 + b * 0.45} ${y - 8}v10`} stroke={O} strokeWidth={2} strokeLinecap="round" opacity={.35} /><rect {...ln} x={60 - b - 3} y={y + 1} width={2 * b + 6} height="10" rx="5" fill="#fff" /></g>; }
  if (kind === "hoodie") { const a = w + 9, i = w - 2, low = ear + 20; return <g><path {...ln} fill={c} d={`M${60 - a} ${low}C${60 - a - 6} ${y - 24} ${60 + a + 6} ${y - 24} ${60 + a} ${low}q-3 6-9 4C${60 + i + 7} ${y + 5} ${60 - i - 7} ${y + 5} ${60 - a + 9} ${low + 4}q-6 2-9-4z`} /><path d={`M${60 - a + 6} ${low - 4}C${60 - a} ${y - 16} ${60 + a} ${y - 16} ${60 + a - 6} ${low - 4}`} fill="none" stroke="#fff" strokeWidth={2} strokeDasharray="4 5" strokeLinecap="round" opacity={.6} /></g>; }
  if (kind === "laurel") return <g>{[-1, 1].map(s => <g key={s}><path d={`M${60 + s * w * 0.95} ${y + 17}Q${60 + s * w} ${y - 3} ${60 + s * 7} ${y - 7}`} fill="none" stroke={O} strokeWidth={3} strokeLinecap="round" />{([[0.98, 11, 60], [0.86, 1, 35], [0.6, -6, 12], [0.3, -9, -6]] as const).map(([k, dy, turn]) => <ellipse key={k} {...ln} strokeWidth={2.2} cx={60 + s * w * k} cy={y + dy} rx="7.5" ry="4.2" fill="#ffcf5c" transform={`rotate(${s * turn} ${60 + s * w * k} ${y + dy})`} />)}</g>)}<circle {...ln} strokeWidth={2.2} cx="60" cy={y - 8} r="4" fill={c} /></g>;
  return null;
}
/** Worn over the chest: an access badge on its lanyard, or a scarf. */
export function Neck({ kind, on, c, t }: { kind: Avatar["neck"]; on: Avatar["kind"]; c: string; t: Tint }) {
  const [y, w] = NECKS[on]; if (!kind || kind === "none") return null;
  if (kind === "badge") return <g className="part drape"><path d={`m50 ${y} 10 13 10-13`} fill="none" stroke={O} strokeWidth={2.5} /><rect {...ln} strokeWidth={2.5} x="51" y={y + 12} width="18" height="15" rx="3" fill="#fff" /><path d={`M55 ${y + 17}h10M55 ${y + 22}h6`} stroke={t[1]} strokeWidth={2} strokeLinecap="round" /></g>;
  return <g><g className="part drape"><path {...ln} fill={c} d={`M${60 + w * 0.35} ${y + 5}l11 1 3 21-12 1z`} /><path d={`m${60 + w * 0.35 + 3} ${y + 21} 11-1`} stroke="#fff" strokeWidth={3} /></g><path {...ln} fill={c} d={`M${60 - w} ${y - 4}q${w} 11 ${2 * w} 0 4 5 1 10-${w} 12-${2 * w + 2} 0-3-5 1-10z`} /><path d={`M${60 - w * 0.55} ${y + 1.5}l-1 6M${60 + w * 0.55} ${y + 1.5}l1 6M60 ${y + 3}v6`} stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={.85} /></g>;
}
/** What the left hand holds. It goes up with the hand. */
export function Held({ kind, on, mood }: { kind: Avatar["held"]; on: Avatar["kind"]; mood: Mood }) {
  if (!kind || kind === "none") return null; const [x, y] = HAND[on][mood === "hyped" || mood === "surprised" || mood === "proud" ? 1 : 0];
  if (kind === "mug") return <g><path d={`M${x + 7} ${y - 4}q9 0 8 6t-9 5`} fill="none" stroke={O} strokeWidth={6} /><path d={`M${x + 7} ${y - 4}q9 0 8 6t-9 5`} fill="none" stroke="#fff" strokeWidth={2} /><path {...ln} fill="#fff" d={`M${x - 9} ${y - 8}h17l-1 15q-1 4-5 4h-5q-4 0-5-4z`} /><ellipse cx={x - 0.5} cy={y - 8} rx="8" ry="2.6" fill="#6b4226" stroke={O} strokeWidth={2.2} /><path d={`m${x - 4} ${y - 1} 3 2.5-3 2.5`} fill="none" stroke="#158a96" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /><path d={`M${x - 4} ${y - 14}q-3-3 0-6M${x + 3} ${y - 14}q-3-3 0-6`} fill="none" stroke="#c6d6e2" strokeWidth={2.4} strokeLinecap="round" /></g>;
  if (kind === "key") return <g><path d={`M${x} ${y + 2}v19M${x} ${y + 14}h7M${x} ${y + 20}h6`} stroke={O} strokeWidth={8} strokeLinecap="round" fill="none" transform={`rotate(180 ${x} ${y})`} /><path d={`M${x} ${y + 2}v19M${x} ${y + 14}h7M${x} ${y + 20}h6`} stroke="#ffcf5c" strokeWidth={3.6} strokeLinecap="round" fill="none" transform={`rotate(180 ${x} ${y})`} /><rect {...ln} x={x - 8.5} y={y - 3} width="17" height="14" rx="4" fill="#ffcf5c" /><path d={`M${x - 4} ${y + 1.5}h8M${x - 4} ${y + 6.5}h4`} stroke={O} strokeWidth={2.4} strokeLinecap="round" /></g>;
  return <g><rect {...ln} x={x - 12} y={y - 10} width="24" height="19" rx="4" fill="#d9e5ee" /><rect x={x - 9} y={y - 7} width="18" height="13" rx="2" fill="#0f2733" /><path d={`m${x - 6} ${y - 4} 3.5 3-3.5 3M${x + 1} ${y + 2.5}h4.5`} fill="none" stroke="#3fd98a" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></g>;
}
/** A quiet glow inside the disc: a wall of bricks, or rings of signal. */
export function Aura({ kind, small }: { kind: Avatar["aura"]; small: boolean }) {
  if (!kind || kind === "none") return null; const y = small ? 50 : 64;
  if (kind === "firewall") return <g className="glow" fill="none"><circle cx="60" cy={y} r="45" stroke="#ff7d70" strokeWidth={5} strokeDasharray="15 3.2" opacity={.75} /><circle cx="60" cy={y} r="39" stroke="#ffb84d" strokeWidth={4.5} strokeDasharray="12.3 3" opacity={.6} /></g>;
  return <g className="glow" fill="none" strokeLinecap="round" strokeWidth={3}><circle cx="60" cy={y} r="46" stroke="#35d0dc" opacity={.8} strokeDasharray="58 14.2" /><circle cx="60" cy={y} r="39" stroke="#35d0dc" opacity={.45} strokeDasharray="30 10.8" /></g>;
}
export function Prop({ mood }: { mood: Mood }) {
  if (mood === "focused") return <g className="part hang"><path d="m99 106 8 9" stroke={O} strokeWidth={7} strokeLinecap="round" /><circle {...ln} cx="92" cy="98" r="10" fill="#d6f7fb" fillOpacity={.92} /><path d="M87 96q2-5 6-5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "hyped" || mood === "proud") return <g className="burst-lines" strokeLinecap="round" strokeWidth={4.5}><path d="m10 34 6 4" stroke="#ffb84d" /><path d="m25 6 3 7" stroke="#ff7d70" /><path d="m110 34-6 4" stroke="#3fd98a" /><path d="m95 6-3 7" stroke="#35d0dc" /><circle cx="5" cy="50" r="2.6" fill="#3fd98a" /><circle cx="115" cy="50" r="2.6" fill="#ffb84d" /></g>;
  if (mood === "offline") return <g className="part float"><path {...ln} fill="#fff" d="M84 112a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.5 9.5 0 0 1 2 19z" /><path d="m88 97 16 12" stroke={O} strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "skeptical" || mood === "curious") return <g className="float" fontFamily="IBM Plex Sans Condensed, system-ui, sans-serif" fontWeight={700} fontSize="22"><text x="101" y="24" fill={mood === "curious" ? "#35d0dc" : "#ffb84d"} stroke={O} strokeWidth={4} paintOrder="stroke">?</text></g>;
  if (mood === "relieved") return <path className="float" d="M103 24q5 7 0 11-6-3 0-11z" fill="#8fdcff" stroke={O} strokeWidth={2.4} />;
  return null;
}

/** Frames are earned in weekly quests. They sit on the backdrop's edge, behind the character. */
export function Frame({ kind, small }: { kind: Avatar["frame"]; small: boolean }) {
  if (!kind || kind === "none") return null; const y = small ? 50 : 64, r = small ? 47 : 52; const at = (deg: number, d = r) => [60 + d * Math.cos((deg * Math.PI) / 180), y + d * Math.sin((deg * Math.PI) / 180)] as const;
  const arc = (a: number, b: number, d = r) => { const [x1, y1] = at(a, d), [x2, y2] = at(b, d); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${d} ${d} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  const st = { fill: "none", strokeWidth: small ? 6 : 4, strokeLinecap: "round" } as const;
  if (kind === "ring") return <circle {...st} cx="60" cy={y} r={r} stroke="#35d0dc" />;
  if (kind === "circuit") return <g>{[0, 60, 120, 180, 240, 300].map(a => <path key={a} {...st} d={arc(a + 9, a + 51)} stroke="#3fd98a" />)}{[0, 60, 120, 180, 240, 300].map(a => { const [x, z] = at(a); return <circle key={a} cx={x} cy={z} r={small ? 5 : 4} fill="#3fd98a" stroke={O} strokeWidth={1.5} />; })}</g>;
  if (kind === "crest") return <g><circle {...st} cx="60" cy={y} r={r} stroke="#ffb84d" /><circle {...st} cx="60" cy={y} r={r - 6} strokeWidth={1.8} stroke="#ffe1ae" />{[30, 150, 210, 330].map(a => { const [x, z] = at(a); return <path key={a} transform={`rotate(45 ${x} ${z})`} d={`M${x - 4.5} ${z - 4.5}h9v9h-9z`} fill="#ffb84d" stroke={O} strokeWidth={1.8} />; })}</g>;
  return <g>{(["#35d0dc", "#6d8dff", "#ff7d70", "#ffb84d", "#3fd98a"] as const).map((c, i) => <path key={c} {...st} strokeWidth={small ? 7 : 5.5} d={arc(i * 72 - 86, i * 72 - 22)} stroke={c} />)}<circle {...st} cx="60" cy={y} r={r - 6} strokeWidth={1.4} strokeDasharray="2 6" stroke="#f4fbff" /></g>;
}

/** The scenery of an act: ground ticks and speed lines, thought nodes, or a beat. */
export function Scene({ act }: { act: Act }) {
  if (act === "run") return <g strokeLinecap="round" fill="none"><g className="stroke-edge" strokeWidth={3}>{[0, 1, 2, 3].map(i => <path key={i} d="M56 119h9" className="tick" style={{ animationDelay: `${i * -0.2}s` }} />)}</g><g stroke="#35d0dc" strokeWidth={3}>{[44, 66, 88].map((y, i) => <path key={y} d={`M4 ${y}h${14 - i * 3}`} className="dash" style={{ animationDelay: `${i * -0.23}s` }} />)}</g></g>;
  if (act === "think") return <g stroke={O} strokeWidth={2}>{([[98, 30, 4.5], [107, 17, 6], [117, 0, 8]] as const).map(([x, y, r], i) => <circle key={x} cx={x} cy={y} r={r} fill={["#35d0dc", "#6d8dff", "#3fd98a"][i]} className="thought" style={{ animationDelay: `${i * 0.24}s` }} />)}</g>;
  if (act !== "dance") return null;
  return <g className="beat" fill="none" stroke="#ffb84d" strokeWidth={3} strokeLinecap="round"><path d="M103 26V11l10-3v14" /><circle cx="100" cy="26" r="3" fill="#ffb84d" /><circle cx="110" cy="22" r="3" fill="#ffb84d" /></g>;
}

/** What each one throws in the air when a level is done, at up to six places around it. */
const TOSSED: Record<Avatar["kind"], (x: number, y: number) => ReactNode> = {
  bot: (x, y) => <g><rect {...ln} strokeWidth={2.2} x={x - 6} y={y - 6} width="12" height="12" rx="3" fill="#35d0dc" /><path d={`M${x - 2} ${y - 2.5}v5M${x + 2} ${y - 2.5}v5`} stroke={O} strokeWidth={2.2} strokeLinecap="round" /></g>,
  tortoise: (x, y) => <path {...ln} strokeWidth={2.2} fill="#3fd98a" d={`M${x} ${y - 7}l6.5 2.5v4q-1 5-6.5 7.5-5.5-2.5-6.5-7.5v-4z`} />,
  owl: (x, y) => <path {...ln} strokeWidth={2.2} fill="#ffcf5c" d={`M${x} ${y - 8}l2.3 5.2 5.7.6-4.2 3.9 1.2 5.6-5-2.9-5 2.9 1.2-5.6-4.2-3.9 5.7-.6z`} />,
  octopus: (x, y) => <g><circle cx={x} cy={y} r="6.5" fill="#a9f0f5" fillOpacity={.75} stroke={O} strokeWidth={2.2} /><circle cx={x - 2} cy={y - 2} r="1.8" fill="#fff" /></g>,
  capybara: (x, y) => <g><path {...ln} strokeWidth={2.2} fill="#7fd06a" d={`M${x} ${y + 7}q-9-4-7-13 9 1 9 8 3-4 7-3-1 7-9 8z`} /></g>,
  shihtzu: (x, y) => <path {...ln} strokeWidth={2.2} fill="#fff" d={`M${x - 5} ${y - 2}h10q0-5 3.5-4t1.5 4q2 1 1 4t-5 2h-11q-3.5 1.5-5-1.5t.5-4.5q-1.5-3 1-4t3.5 4z`} />,
  whale: (x, y) => <path {...ln} strokeWidth={2.2} fill="#8fdcff" d={`M${x} ${y - 8}q8 9 5 13-5 5-10 0-3-4 5-13z`} />,
};
const AROUND = [[14, 40, 0], [106, 36, -350], [30, 14, -700], [92, 12, -1050], [6, 74, -200], [114, 70, -900]] as const;
export const Tossed = ({ act, kind }: { act?: Act; kind: Avatar["kind"] }) => act !== "win" && act !== "perfect" ? null : <g>{AROUND.slice(0, act === "win" ? 3 : 6).map(([x, y, d]) => <g key={d} className="fx" style={{ animationDelay: `${(-d / 850).toFixed(2)}s` }}>{TOSSED[kind](x, y)}</g>)}</g>;
/** A capybara wears its trophy: a yuzu, dropped on its head. */
const Yuzu = ({ y }: { y: number }) => <g className="topper"><path d={`M60 ${y - 15}v-4`} stroke={O} strokeWidth={3} strokeLinecap="round" /><circle {...ln} cx="60" cy={y - 7} r="8.5" fill="#ffab3d" /><path d={`M61 ${y - 17}q7-5 11 0-5 4-11 0z`} fill="#7fd06a" stroke={O} strokeWidth={2} strokeLinejoin="round" /><path d={`M55 ${y - 10}q2-3 5-3`} stroke="#ffe1ae" strokeWidth={2.4} strokeLinecap="round" fill="none" /></g>;

/** The whole picture, in the order it is painted. Each app adds only what is its own: how it moves. */
export function Figure({ look, mood, act, small, still }: { look: Avatar; mood: Mood; act?: Act; small: boolean; /** Nothing will move, so speed lines and beats are left out. */ still?: boolean }) {
  const { kind } = look; const t = TINT[look.tint]; const c = look.tint === "amber" ? TINT.cobalt[0] : TINT.amber[0]; const party = act === "win" || act === "perfect"; // gear always stands out from the body
  const face = act === "cheer" || party ? (kind === "capybara" ? "relieved" : "hyped") : mood; const arms = act === "cheer" || party ? "hyped" : mood;
  return <>{/* The backdrop keeps every character legible on every surface, in both themes. */}
    <circle cx="60" cy={small ? 50 : 64} r={small ? 50 : 52} className="fill-stage" /><Aura kind={look.aura} small={small} /><Frame kind={look.frame} small={small} />{!small && <ellipse cx="60" cy="117" rx="28" ry="3" fill={O} opacity={.35} className="spot" />}
    {act && !still && <Scene act={act} />}<g key={act ?? mood} className="who">{(!small || kind === "tortoise") && <Behind kind={kind} t={t} mood={arms} />}
      <g className="head"><Head kind={kind} t={t} /><Face kind={kind} mood={face} lid={LID[kind] ?? t[1]} /><Eyewear kind={look.eyewear} on={kind} c={c} /><Gear kind={look.gear} on={kind} c={c} />{party && kind === "capybara" && <Yuzu y={TOP.capybara[0] - (["beanie", "cap", "hoodie", "laurel"].includes(look.gear) ? 13 : 0)} />}</g>
      <Neck kind={look.neck} on={kind} c={c} t={t} />{!small && <Held kind={look.held} on={kind} mood={arms} />}{!small && !act && (mood !== "offline" || !look.held) && <Prop mood={mood} />}</g><Tossed act={act} kind={kind} /></>;
}

/** What each character is called, and what it says when tapped. */
export const CREW: Record<Avatar["kind"], { name: string; chat: string[] }> = {
  bot: { name: "Nibble", chat: ["Beep. That tickles.", "One byte at a time.", "Confidentiality! Integrity! Availability! Sorry, reflex.", "I dream in uptime."] },
  tortoise: { name: "Moat", chat: ["Layers. Always layers.", "I patched before breakfast.", "No rush. Least privilege first.", "This shell is defense in depth."] },
  owl: { name: "Trace", chat: ["Whooo logged in at 3 a.m.?", "Every sixty seconds. Suspicious.", "I blink once per alert.", "Baseline first, theory second."] },
  octopus: { name: "Pivot", chat: ["Eight arms, zero unauthorized scans.", "Is that in scope?", "I squeeze through small gaps.", "Write it down or it didn't happen."] },
  capybara: { name: "Mellow", chat: ["Big alert. Small breath. Then we look.", "Nobody ever patched faster by panicking.", "I get along with everyone. Even legacy systems.", "Snacks are in the backpack. So is the runbook."] },
  shihtzu: { name: "Biscuit", chat: ["Bark first, triage second. Kidding. Triage first.", "I heard that packet drop.", "Who's a good analyst? You are.", "I sit, I stay, I escalate."] },
  whale: { name: "Fathom", chat: ["I listen to the deep packets.", "Something is pinging down there.", "Come up for air between levels.", "Threats have a sound. Mostly low."] },
};

/** One guide per track, so each certification has a familiar face. */
export const HOSTS: Record<Cert, { name: string; what: string; line: string; look: Avatar }> = {
  CC: { name: "Nibble", what: "terminal bot", line: "Boots fast, asks good questions, starts from the basics.", look: { kind: "bot", tint: "cyan", eyewear: "none", gear: "none" } },
  "SEC+": { name: "Moat", what: "shield tortoise", line: "Slow to panic. Believes every wall deserves a second wall.", look: { kind: "tortoise", tint: "phosphor", eyewear: "none", gear: "none" } },
  "CYSA+": { name: "Trace", what: "night-shift owl", line: "Reads logs for fun and notices what repeats.", look: { kind: "owl", tint: "amber", eyewear: "glasses", gear: "none" } },
  "PT+": { name: "Pivot", what: "octopus", line: "Eight hands, one signed scope document.", look: { kind: "octopus", tint: "coral", eyewear: "none", gear: "headset" } },
};
