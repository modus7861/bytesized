import type { ReactNode } from "react";
import type { Avatar } from "../../shared/avatar";
import type { Cert } from "../../shared/types";

/**
 * The ByteSized cast: four animals from the Philippines in hoodies. One rig draws them all, so every face, accessory
 * and hoodie color fits every animal. Parts move on their own (ears, tail, eyes, hoodie strings), and all of it is
 * transform and opacity. Drawn on a 120 grid; under 48px only the head is shown.
 */
export type Mood = "idle" | "focused" | "celebrating" | "encouraging" | "offline" | "approved" | "surprised" | "proud";
export type Feat = "hop" | "spin" | "wiggle" | "peek" | null;
const O = "#2b1a40", CREAM = "#fff3dc", BLUSH = "#f58fa6";
const TINT: Record<Avatar["tint"], [main: string, dark: string]> = { ube: ["#8a4fd0", "#6a32a8"], kalamansi: ["#8fcb3a", "#5f951c"], mangga: ["#ffb62e", "#dd8a00"], gumamela: ["#e8487a", "#b81f52"], dagat: ["#2f9fd6", "#1b739f"] };
const FUR: Record<Avatar["kind"], [fur: string, shade: string]> = { tarsier: ["#c98f5b", "#a56c3c"], pangolin: ["#f3dcb8", "#a8714b"], aspin: ["#e2a24d", "#b87427"], civet: ["#87738f", "#4a3a57"] };
const ln = { stroke: O, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The pangolin's scales: position and turn, lowest row first so each row overlaps the one below. */
const SCALES = [[36, 68, 38], [84, 68, -38], [28, 56, 26], [92, 56, -26], [25, 42, 16], [95, 42, -16], [33, 29, 12], [87, 29, -12], [47, 31, 4], [73, 31, -4], [60, 32, 0], [41, 19, 8], [79, 19, -8], [54, 20, 2], [67, 20, -2], [60, 11, 0]] as const;

function Tail({ kind }: { kind: Avatar["kind"] }) {
  const [fur, shade] = FUR[kind]; const d = kind === "tarsier" ? "M74 100q22 4 24-16t12-22" : kind === "pangolin" ? "M72 104q26 6 34-14" : kind === "aspin" ? "M74 100q20-2 20-20 0-8-6-9" : "M74 102q24 4 30-16 4-14-6-20";
  const w = kind === "tarsier" ? 5 : kind === "pangolin" ? 15 : kind === "aspin" ? 9 : 12;
  return <g className="tail" fill="none" strokeLinecap="round"><path d={d} stroke={O} strokeWidth={w + 6} /><path d={d} stroke={kind === "pangolin" ? shade : fur} strokeWidth={w} />
    {kind === "tarsier" && <path d="M108 68q3-3 2-6" stroke={shade} strokeWidth={9} />}{kind === "civet" && <path d={d} stroke={shade} strokeWidth={w} strokeDasharray="5 9" strokeLinecap="butt" />}
    {kind === "pangolin" && <path d="m82 101 4 7m5-10 5 6m1-11 6 4" stroke={O} strokeWidth={2} />}</g>;
}
function Ears({ kind }: { kind: Avatar["kind"] }) {
  const [fur, shade] = FUR[kind]; const pair = (l: ReactNode, r: ReactNode) => <><g className="ear ear-l">{l}</g><g className="ear ear-r">{r}</g></>;
  if (kind === "tarsier") return pair(<><ellipse {...ln} cx="27" cy="29" rx="11" ry="14" fill={fur} transform="rotate(-28 27 29)" /><ellipse cx="28" cy="30" rx="5" ry="8" fill={BLUSH} transform="rotate(-28 28 30)" /></>, <><ellipse {...ln} cx="93" cy="29" rx="11" ry="14" fill={fur} transform="rotate(28 93 29)" /><ellipse cx="92" cy="30" rx="5" ry="8" fill={BLUSH} transform="rotate(28 92 30)" /></>);
  if (kind === "civet") return pair(<><path {...ln} fill={shade} d="M30 38 28 17q0-4 4-3l18 10z" /><path fill={BLUSH} d="m34 28-1-7 8 5z" /></>, <><path {...ln} fill={shade} d="m90 38 2-21q0-4-4-3L70 24z" /><path fill={BLUSH} d="m86 28 1-7-8 5z" /></>);
  return null; // the aspin's ears flop in front of the head, and a pangolin's hide under its scales
}
function Skull({ kind }: { kind: Avatar["kind"] }) {
  const [fur, shade] = FUR[kind];
  if (kind === "tarsier") return <><path {...ln} fill={fur} d="M60 16c22 0 36 14 36 32S80 80 60 80 24 66 24 48s14-32 36-32z" /><path d="M52 18q8 8 16 0" fill={shade} /></>;
  if (kind === "pangolin") return <><path {...ln} fill={shade} d="M60 12c22 0 35 14 35 33S80 80 60 80 25 64 25 45s13-33 35-33z" />
    {SCALES.map(([x, y, turn], i) => <path key={i} d="M-9.500-7Q-10 5 0 12 10 5 9.500-7 0-12-9.500-7z" transform={`translate(${x} ${y}) rotate(${turn})`} fill={i % 2 ? "#c48a5c" : shade} stroke={O} strokeWidth={2.400} strokeLinejoin="round" />)}
    <path {...ln} strokeWidth={2.500} fill={fur} d="M60 39c10-5 27-3 27 10 0 11-13 13-17 23-2 7-5 10-10 10s-8-3-10-10c-4-10-17-12-17-23 0-13 17-15 27-10z" /></>;
  if (kind === "aspin") return <><path {...ln} fill={fur} d="M60 17c20 0 33 13 33 31 0 20-15 33-33 33S27 68 27 48c0-18 13-31 33-31z" /><path fill={CREAM} d="M55 19h10l3 32c14 2 17 27-8 28-25-1-22-26-8-28z" />
    <g className="ear ear-l"><path {...ln} fill={shade} d="M40 20q-14-2-19 13-4 15 3 24 8 2 11-9 1-14 9-22z" /></g><g className="ear ear-r"><path {...ln} fill={shade} d="M80 20q14-2 19 13 4 15-3 24-8 2-11-9-1-14-9-22z" /></g></>;
  return <><path {...ln} fill={fur} d="M60 19c20 0 34 12 34 29 0 19-16 33-34 33S26 67 26 48c0-17 14-29 34-29z" /><path fill={shade} d="M28 45c8-11 22-9 32-1 10-8 24-10 32 1 0 14-20 20-32 9-12 11-32 5-32-9z" /><path fill={CREAM} d="M60 52c9 0 15 9 13 17-2 7-7 10-13 10s-11-3-13-10c-2-8 4-17 13-17z" /><path d="M60 21v14M51 23v8M69 23v8" stroke={shade} strokeWidth={4} strokeLinecap="round" /></>;
}

/** Mood wins over the chosen face, so a reaction always reads the same way whoever is on screen. */
function Face({ kind, face, mood }: { kind: Avatar["kind"]; face: Avatar["face"]; mood: Mood }) {
  const big = kind === "tarsier"; const r = big ? 13 : 8; const y = big ? 47 : 48; const [L, R] = big ? [44, 76] : [45, 75]; const iris = big ? "#ffb62e" : "#ffffff"; const wide = mood === "surprised" ? 1.500 : 0;
  const open = (x: number) => <g key={x}><circle cx={x} cy={y} r={r + wide} fill={iris} stroke={O} strokeWidth={2.500} /><g className="pupil"><circle cx={x} cy={y} r={mood === "surprised" ? r * 0.4 : big ? 7.500 : 5.200} fill={O} /><circle cx={x + 2} cy={y - 2.500} r={big ? 2.600 : 1.800} fill="#fff" /></g></g>;
  const shut = (x: number, up: boolean) => <path key={x} d={up ? `M${x - 7} ${y + 3}q7-9 14 0` : `M${x - 7} ${y}q7 7 14 0`} fill="none" stroke={kind === "civet" ? CREAM : O} strokeWidth={3.600} strokeLinecap="round" />;
  const lid = (x: number) => <path key={`l${x}`} d={`M${x - r - 1} ${y - 1}a${r + 1} ${r + 1} 0 0 1 ${2 * r + 2} 0z`} fill={FUR[kind][kind === "civet" ? 1 : 0]} stroke={O} strokeWidth={2.500} strokeLinejoin="round" />;
  const S = ({ d }: { d: string }) => <path d={d} fill="none" stroke={O} strokeWidth={2.800} strokeLinecap="round" />;
  const smile = <S d="M53 70q3.500 4 7 0 3.500 4 7 0" />; const grin = <path d="M51 68q9 3 18 0-1 10-9 10t-9-10z" fill={O} stroke={O} strokeWidth={2} strokeLinejoin="round" />; const tongue = <path d="M56 76q4-3 8 0-4 3-8 0z" fill={BLUSH} />;
  const brow = <g fill="none" stroke={kind === "civet" ? CREAM : O} strokeWidth={2.600} strokeLinecap="round"><path d={`M${L - 7} ${y - r - 4}l9-3M${R + 7} ${y - r - 4}l-9-3`} /></g>;
  const [eyes, mouth, blink] = ((): [ReactNode, ReactNode, boolean] => {
    if (mood === "celebrating") return [<>{shut(L, true)}{shut(R, true)}</>, <>{grin}{tongue}</>, false];
    if (mood === "proud") return [<>{shut(L, false)}{shut(R, false)}</>, <>{grin}{tongue}</>, false];
    if (mood === "surprised") return [<>{open(L)}{open(R)}</>, <ellipse cx="60" cy="72" rx="4" ry="5" fill={O} />, false];
    if (mood === "focused") return [<>{open(L)}{open(R)}</>, <S d="M56 71h7" />, true];
    if (mood === "encouraging") return [<>{open(L)}{open(R)}{brow}</>, smile, true];
    if (mood === "offline") return [<>{shut(L, false)}{shut(R, false)}</>, <S d="M57 71q3 2 6 0" />, false];
    if (mood === "approved" || face === "wink") return [<>{open(L)}{shut(R, true)}</>, <>{grin}{tongue}</>, false];
    if (face === "calm") return [<>{open(L)}{open(R)}{lid(L)}{lid(R)}</>, smile, true];
    if (face === "keen") return [<>{open(L)}{open(R)}{brow}</>, <S d="M54 70q7 5 13-1" />, true];
    return [<>{open(L)}{open(R)}</>, smile, true];
  })();
  const nose = <path d={big ? "M57 60h6l-3 3.500z" : kind === "pangolin" ? "M56 64h8q0 4-4 4.500-4-.5-4-4.500z" : "M54.500 59h11q1 5-5.500 7-6.500-2-5.500-7z"} fill={O} stroke={O} strokeWidth={2} strokeLinejoin="round" />;
  const drop = kind === "pangolin" ? <g transform="translate(18 20.500) scale(.7)"><g transform="translate(0 4)">{mouth}</g></g> : mouth;
  return <><g className={blink ? "blink" : undefined}>{eyes}</g>{nose}{drop}<g fill={BLUSH} opacity={.7}><ellipse cx={kind === "pangolin" ? 46 : 37} cy="64" rx={kind === "pangolin" ? 3.200 : 4.500} ry="3" /><ellipse cx={kind === "pangolin" ? 74 : 83} cy="64" rx={kind === "pangolin" ? 3.200 : 4.500} ry="3" /></g></>;
}
const Eyewear = ({ kind, tint }: { kind: Avatar["eyewear"]; tint: string }) => kind === "glasses" ? <g fill="none" stroke={O} strokeWidth={3.400}><circle cx="44.500" cy="47.500" r="14" fill="#fff" fillOpacity={.18} /><circle cx="75.500" cy="47.500" r="14" fill="#fff" fillOpacity={.18} /><path d="M58.500 46h3M30 44l-5-2M90 44l5-2" /></g>
  : kind === "visor" ? <g><path {...ln} fill={tint} fillOpacity={.5} d="M27 38q33-9 66 0l-2 15q-2 7-10 7H69l-9-6-9 6H39q-8 0-10-7z" /><path d="m38 41-3 11" stroke="#fff" strokeWidth={3.500} strokeLinecap="round" opacity={.8} /></g> : null;
const Gear = ({ kind, tint }: { kind: Avatar["gear"]; tint: string }) => kind === "headset" ? <g><path d="M24 50V42a36 32 0 0 1 72 0v8" fill="none" stroke={O} strokeWidth={9} /><path d="M24 50V42a36 32 0 0 1 72 0v8" fill="none" stroke={tint} strokeWidth={3.500} /><rect {...ln} x="16" y="44" width="14" height="22" rx="7" fill={tint} /><rect {...ln} x="90" y="44" width="14" height="22" rx="7" fill={tint} /><path d="M95 66q-1 12-20 12" fill="none" {...ln} /><circle cx="73" cy="78" r="3.500" fill={O} /></g>
  : kind === "cap" ? <g><path {...ln} fill={tint} d="M31 30q3-20 29-20t29 20q-29-7-58 0z" /><path {...ln} fill={tint} d="M58 24q30-2 46 10-22-3-46-3z" /></g> : null;

function Body({ kind, tint, mood, badge }: { kind: Avatar["kind"]; tint: [string, string]; mood: Mood; badge: boolean }) {
  const [fur] = FUR[kind]; const [main, dark] = tint;
  const arm = (side: "l" | "r", d: string, x: number, y: number) => <g className={`arm arm-${side}`}><path d={d} fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" /><path d={d} fill="none" stroke={main} strokeWidth={8} strokeLinecap="round" /><circle {...ln} cx={x} cy={y} r="5.500" fill={fur} /></g>;
  const up = mood === "celebrating" || mood === "surprised";
  return <><g className="legs"><ellipse {...ln} cx="49" cy="113" rx="9" ry="5" fill={fur} /><ellipse {...ln} cx="71" cy="113" rx="9" ry="5" fill={fur} /></g>
    {arm("l", up ? "M44 90q-12-3-18-12" : "M44 90q-9 4-11 12", up ? 24 : 32, up ? 75 : 104)}{arm("r", up ? "M76 90q12-3 18-12" : mood === "idle" || mood === "approved" ? "M76 90q12 0 18-11" : "M76 90q9 4 11 12", up ? 96 : mood === "idle" || mood === "approved" ? 96 : 88, up ? 75 : mood === "idle" || mood === "approved" ? 76 : 104)}
    <path {...ln} fill={main} d="M39 112V96q0-21 21-21t21 21v16q-21 5-42 0z" /><path fill={dark} d="M47 101h26l3 8q-16 4-32 0z" /><g className="strings" fill="none" stroke={CREAM} strokeWidth={2.600} strokeLinecap="round"><path d="M54 82v10M66 82v8" /></g>
    {badge && <g className="swing"><path d="m48 80 12 13 12-13" fill="none" stroke={O} strokeWidth={2.500} /><rect {...ln} strokeWidth={2.500} x="52" y="91" width="16" height="14" rx="3" fill="#fff" /><path d="M56 96h8M56 100h5" stroke={dark} strokeWidth={2} strokeLinecap="round" /></g>}</>;
}
function Prop({ mood }: { mood: Mood }) {
  if (mood === "focused") return <g className="lens"><path d="m97 105 9 9" stroke={O} strokeWidth={8} strokeLinecap="round" /><circle {...ln} cx="90" cy="97" r="11" fill="#dff3ff" fillOpacity={.92} /><path d="M84 95q2-5 7-5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "celebrating" || mood === "proud") return <g className="confetti" strokeLinecap="round" strokeWidth={4.500}><path d="m12 40 5 4" stroke="#ffb62e" /><path d="m24 10 2 6" stroke="#e8487a" /><path d="m108 38-5 4" stroke="#8fcb3a" /><path d="m96 8-2 6" stroke="#2f9fd6" /><circle cx="8" cy="58" r="2.500" fill="#8fcb3a" /><circle cx="112" cy="56" r="2.500" fill="#ffb62e" /></g>;
  if (mood === "offline") return <g><path {...ln} fill="#fff" d="M84 112a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 2 19z" /><path d="m88 97 16 12" stroke={O} strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "approved") return <g><circle {...ln} cx="97" cy="102" r="14" fill="#8fcb3a" /><path d="m90 102 5 5 9-10" fill="none" stroke={O} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></g>;
  return null;
}

/** Decorative by default. Pass a label only where the character says something the text does not. */
export default function Character({ look, mood = "idle", size = 96, label, feat = null }: { look: Avatar; mood?: Mood; size?: number; label?: string; feat?: Feat }) {
  const small = size < 48; const tint = TINT[look.tint];
  return <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-mood={mood} style={{ width: size, height: size }} className="relative inline-block shrink-0">
    <svg viewBox={small ? "10 2 100 100" : "0 0 120 120"} width={size} height={size} focusable="false" className={`block overflow-visible ${small ? "" : `rig mood-${mood}`} ${feat ? `feat-${feat}` : ""}`}>
      {/* The backdrop keeps every animal legible on every surface, dark mode included. */}
      <circle cx="60" cy={small ? 52 : 64} r={small ? 50 : 52} className="fill-stage" />
      {!small && <ellipse cx="60" cy="116" rx="26" ry="3.500" fill={O} opacity={.16} className="shadow-spot" />}
      <g key={mood} className="who">{!small && <><Tail kind={look.kind} /><Body kind={look.kind} tint={tint} mood={mood} badge={look.gear === "badge"} /></>}
        <g className="head" transform={small ? "translate(0 5)" : undefined}><Ears kind={look.kind} /><Skull kind={look.kind} /><Face kind={look.kind} face={look.face} mood={mood} /><Eyewear kind={look.eyewear} tint={tint[0]} /><Gear kind={look.gear} tint={tint[0]} /></g>
        {small ? look.gear === "badge" && <circle cx="94" cy="86" r="10" fill={tint[0]} stroke={O} strokeWidth={4} /> : <Prop mood={mood} />}</g>
    </svg></span>;
}

/** One host per track, so each certification has a familiar face. */
export const HOSTS: Record<Cert, { name: string; animal: string; line: string; look: Avatar }> = {
  CC: { name: "Tala", animal: "tarsier", line: "Big eyes, first steps. Nothing slips past Tala.", look: { kind: "tarsier", face: "bright", eyewear: "none", gear: "badge", tint: "mangga" } },
  "SEC+": { name: "Baluti", animal: "pangolin", line: "Armor in layers. Baluti believes in defense in depth.", look: { kind: "pangolin", face: "bright", eyewear: "none", gear: "none", tint: "dagat" } },
  "CYSA+": { name: "Bantay", animal: "aspin", line: "A watchdog with a headset. Bantay sniffs out odd logs.", look: { kind: "aspin", face: "keen", eyewear: "none", gear: "headset", tint: "kalamansi" } },
  "PT+": { name: "Alamid", animal: "civet", line: "Sneaks in at night, with written permission.", look: { kind: "civet", face: "wink", eyewear: "none", gear: "cap", tint: "gumamela" } },
};
