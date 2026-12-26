import { type CSSProperties, useEffect, useRef } from "react";
import { Figure, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";
import type { Avatar } from "@bytesized/shared/avatar";
export { CREW, HOSTS, type Act, type Feat, type Mood } from "@bytesized/shared/art/character";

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
  const small = size < 48; const ref = useGaze(!small);
  return <span ref={ref} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-mood={mood} style={{ width: size, height: size, ...style }} className="relative inline-block shrink-0">
    <svg viewBox={small ? "10 0 100 100" : "0 0 120 120"} width={size} height={size} focusable="false" className={`block overflow-visible ${small ? "" : `rig mood-${mood}`} ${feat ? `feat-${feat}` : ""} ${act ? `act-${act} act-${look.kind}${turn % 2 ? " act-alt" : ""}` : ""}`}><Figure look={look} mood={mood} act={act} small={small} /></svg></span>;
}
