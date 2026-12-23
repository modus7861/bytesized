import type { ReactNode } from "react";
import type { Avatar } from "../../shared/avatar";
import type { Cert } from "../../shared/types";

/**
 * The ByteSized cast. Each character is built from a security object and looks out through a cream face window,
 * so any head, face, accessory and color works together. Drawn on a 120 grid; under 48px only the head is shown.
 */
export type Mood = "idle" | "focused" | "celebrating" | "encouraging" | "offline" | "approved";
const OUT = "#1f2337", CREAM = "#fff6e3", BLUSH = "#f3a79b";
const FILL: Record<Avatar["color"], [main: string, accent: string]> = {
  indigo: ["#3a405a", "#ffc857"], jungle: ["#498467", "#ffc857"], mint: ["#52b788", "#3a405a"], scarlet: ["#db3a34", "#3a405a"], pollen: ["#ffc857", "#498467"],
};
const line = { stroke: OUT, strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Head({ head, c, accent }: { head: Avatar["head"]; c: string; accent: string }) {
  switch (head) {
    case "shield": return <><path {...line} fill={c} d="M60 14c9 8 20 11 30 11q5 0 5 6v21c0 20-15 33-35 39-20-6-35-19-35-39V31q0-6 5-6c10 0 21-3 30-11z" /><path d="M60 21v8" stroke={accent} strokeWidth={5} strokeLinecap="round" /></>;
    case "lock": return <><path d="M42 38V29a18 18 0 0 1 36 0v9" fill="none" stroke={OUT} strokeWidth={14} /><path d="M42 40V29a18 18 0 0 1 36 0v11" fill="none" stroke={accent} strokeWidth={7} /><rect {...line} x="24" y="34" width="72" height="56" rx="20" fill={c} /></>;
    case "packet": return <><path {...line} fill={c} d="M42 18h32l21 20v36q0 16-16 16H41q-16 0-16-16V35q0-17 17-17z" /><path {...line} fill={accent} d="M74 18v13q0 7 7 7h14z" /></>;
    case "fox": return <><path {...line} fill={c} d="M27 18q1-6 7-3l16 13h20l16-13q6-3 7 3l3 33c0 24-16 40-36 40S24 75 24 51z" /><path fill={accent} d="m32 24 9 8-10 8zM88 24l-9 8 10 8z" /></>;
    case "cloud": return <><path {...line} fill={c} d="M42 90a20 20 0 0 1-13-35 20 20 0 0 1 14-29 22 22 0 0 1 38 3 18 18 0 0 1 11 28 18 18 0 0 1-13 33z" /><path d="M50 30q5-5 12-4" stroke={accent} strokeWidth={5} strokeLinecap="round" fill="none" /></>;
  }
}

/** Mood wins over the chosen face, so a reaction always reads the same way whoever is on screen. */
function Face({ face, mood }: { face: Avatar["face"]; mood: Mood }) {
  const dot = (x: number, y = 61) => <g key={x}><circle cx={x} cy={y} r={4.6} fill={OUT} /><circle cx={x + 1.6} cy={y - 1.7} r={1.5} fill="#fff" /></g>;
  const arc = (x: number, up: boolean) => <path key={x} d={up ? `M${x - 5} 63q5-7 10 0` : `M${x - 5} 60q5 5 10 0`} />;
  const brow = (l: string, r: string) => <path d={`${l}${r}`} />;
  const S = ({ children }: { children: ReactNode }) => <g fill="none" stroke={OUT} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">{children}</g>;
  const smile = "M54 69q6 6 12 0";
  const [eyes, extra, blink] = ((): [ReactNode, ReactNode, boolean] => {
    if (mood === "celebrating") return [<S>{arc(47, true)}{arc(73, true)}</S>, <path d="M52 67h16q-1 9-8 9t-8-9z" fill={OUT} />, false];
    if (mood === "focused") return [<>{dot(49, 63)}{dot(75, 63)}</>, <S>{brow("M43 53l9-1", "M70 51l9 2")}<path d="M57 72h7" /></S>, true];
    if (mood === "encouraging") return [<>{dot(47)}{dot(73)}</>, <S>{brow("M41 54l8-3", "M79 54l-8-3")}<path d={smile} /></S>, true];
    if (mood === "offline") return [<S>{arc(47, false)}{arc(73, false)}</S>, <S><path d="M56 71q4 3 8 0" /></S>, false];
    if (mood === "approved" || face === "wink") return [<>{dot(47)}<S>{arc(73, true)}</S></>, <S><path d={smile} /></S>, false];
    if (face === "calm") return [<S>{arc(47, false)}{arc(73, false)}</S>, <S><path d={smile} /></S>, false];
    if (face === "keen") return [<>{dot(47)}{dot(73)}</>, <S>{brow("M42 53h9", "M70 52l9-2")}<path d="M55 70q6 4 11-1" /></S>, true];
    return [<>{dot(47)}{dot(73)}</>, <S><path d={smile} /></S>, true];
  })();
  return <><g className={blink ? "blink" : undefined}>{eyes}</g>{extra}<g fill={BLUSH} opacity={.75}><circle cx="40" cy="69" r="3.6" /><circle cx="80" cy="69" r="3.6" /></g></>;
}

const Eyewear = ({ kind, accent }: { kind: Avatar["eyewear"]; accent: string }) => kind === "round" ? <g fill="none" stroke={OUT} strokeWidth={3}><circle cx="47" cy="61" r="9.5" /><circle cx="73" cy="61" r="9.5" /><path d="M56.500 60q3.500-2 7 0" /></g>
  : kind === "visor" ? <g><path {...line} fill={accent} fillOpacity={.45} d="M35 53h50v8q0 8-9 8H66l-6-5-6 5H44q-9 0-9-8z" /></g> : null;
const Gear = ({ kind, accent }: { kind: Avatar["gear"]; accent: string }) => kind === "headset" ? <g><path d="M24 56V44a36 32 0 0 1 72 0v12" fill="none" stroke={OUT} strokeWidth={9} /><path d="M24 56V44a36 32 0 0 1 72 0v12" fill="none" stroke={accent} strokeWidth={3.5} />
    <rect {...line} x="16" y="51" width="14" height="22" rx="7" fill={accent} /><rect {...line} x="90" y="51" width="14" height="22" rx="7" fill={accent} /><path d="M96 73q-2 11-17 11" fill="none" {...line} /><circle cx="77" cy="84" r="4" fill={OUT} /></g>
  : kind === "cap" ? <path {...line} fill={accent} d="M31 34q3-21 29-21t29 21l13 2q4 4-3 6-39-7-68-1-4-3 0-7z" /> : null;

/** Hands and props carry the mood in silhouette, for anyone who cannot read the face at this size. */
function Pose({ mood, c, accent, badge }: { mood: Mood; c: string; accent: string; badge: boolean }) {
  const arm = (d: string) => <g key={d} fill="none" strokeLinecap="round"><path d={d} stroke={OUT} strokeWidth={14} /><path d={d} stroke={c} strokeWidth={7.500} /></g>;
  const up = mood === "celebrating"; const arms = up ? ["M40 101Q22 96 15 80", "M80 101q18-5 25-21"] : mood === "idle" ? ["M40 101q-10 2-15 9", "M80 101q18-4 23-18"] : mood === "encouraging" ? ["M40 101q-10 2-15 9", "M80 101q14 4 21-9"] : ["M40 101q-10 2-15 9", "M80 101q10 2 15 9"];
  return <>{arms.map(arm)}<path {...line} fill={c} d="M36 118V104q0-16 24-16t24 16v14z" />
    {badge && <g><path d="M50 91l10 13 10-13" fill="none" stroke={accent} strokeWidth={4} /><rect {...line} strokeWidth={3} x="52" y="102" width="16" height="13" rx="3" fill={CREAM} /></g>}</>;
}
function Prop({ mood }: { mood: Mood }) {
  if (mood === "focused") return <g><path d="m99 107 9 9" stroke={OUT} strokeWidth={8} strokeLinecap="round" /><circle cx="91" cy="99" r="11" fill="#dff3ff" fillOpacity={.9} {...line} /><path d="M85 97q2-5 7-5" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "celebrating") return <g className="sparks" fill="#ffc857" stroke={OUT} strokeWidth={2} strokeLinejoin="round"><path d="m12 40 3 7 7 3-7 3-3 7-3-7-7-3 7-3zM108 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></g>;
  if (mood === "offline") return <g><path {...line} strokeWidth={3} fill={CREAM} d="M84 112a9 9 0 0 1 0-18 12 12 0 0 1 22-1 9.500 9.500 0 0 1 2 19z" /><path d="m88 97 16 12" stroke={OUT} strokeWidth={3} strokeLinecap="round" /></g>;
  if (mood === "approved") return <g><circle {...line} cx="96" cy="100" r="15" fill="#498467" /><path d="m89 100 5 5 9-10" fill="none" stroke="#fff" strokeWidth={4.500} strokeLinecap="round" strokeLinejoin="round" /></g>;
  return null;
}

/** Decorative by default. Pass a label only where the character says something the text does not. */
export default function Character({ look, mood = "idle", size = 96, label }: { look: Avatar; mood?: Mood; size?: number; label?: string }) {
  const [c, accent] = FILL[look.color]; const small = size < 48; const live = !small && (mood === "idle" || mood === "offline");
  return <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-mood={mood} style={{ width: size, height: size }} className={`relative inline-block shrink-0`}>
    <span key={mood} className={`block size-full ${small ? "" : "mood-in"}`}>
      <svg viewBox={small ? "6 0 108 108" : "0 0 120 120"} width={size} height={size} focusable="false" className={`block ${live ? "breathe" : ""}`}>
        {/* The backdrop keeps every color legible on every surface, dark mode included. */}
        <circle cx="60" cy={small ? 54 : 66} r={small ? 54 : 52} className="fill-stage" />
        {!small && <Pose mood={mood} c={c} accent={accent} badge={look.gear === "badge"} />}
        <Head head={look.head} c={c} accent={accent} />
        <rect x="33" y="46" width="54" height="34" rx="17" fill={CREAM} stroke={OUT} strokeWidth={3} />
        <Face face={look.face} mood={mood} /><Eyewear kind={look.eyewear} accent={accent} /><Gear kind={look.gear} accent={accent} />
        {small ? look.gear === "badge" && <circle cx="94" cy="88" r="10" fill={accent} stroke={OUT} strokeWidth={4} /> : <Prop mood={mood} />}
      </svg></span></span>;
}

/** One host per track, so each certification has a familiar face. */
export const HOSTS: Record<Cert, { name: string; look: Avatar }> = {
  CC: { name: "Pip", look: { head: "shield", face: "bright", eyewear: "none", gear: "none", color: "mint" } },
  "SEC+": { name: "Hasp", look: { head: "lock", face: "keen", eyewear: "none", gear: "badge", color: "pollen" } },
  "CYSA+": { name: "Nimbus", look: { head: "cloud", face: "calm", eyewear: "round", gear: "headset", color: "indigo" } },
  "PT+": { name: "Rusty", look: { head: "fox", face: "wink", eyewear: "none", gear: "cap", color: "scarlet" } },
};
