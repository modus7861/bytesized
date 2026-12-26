import { type CSSProperties, useEffect, useRef } from "react";
import { Behind, Eyewear, Face, Frame, Gear, Head, ln, O, Prop, Scene, TINT, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";
import type { Avatar } from "@bytesized/shared/avatar";
export { HOSTS, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";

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
