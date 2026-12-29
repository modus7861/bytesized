import { type PointerEvent, type ReactNode, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Avatar } from "@bytesized/shared/avatar";
import { bubbleWidth, placeBubble, type Place } from "@bytesized/shared/bubble";
import { play, voice } from "../lib/sound";
import Character, { type Act, CREW, type Feat, type Mood } from "./Character";

const TRICKS: [Feat, Mood | null][] = [["hop", "proud"], ["wiggle", "surprised"], ["spin", null], ["peek", "curious"], ["hop", "hyped"]];
const linesFor = (look: Avatar) => CREW[look.kind].chat;
const NONE = { top: 0, right: 0, bottom: 0, left: 0 };
/** What a character says, on a layer over the whole page, so no box can cut it off. It goes away when the page moves under it. */
function Speech({ by, onGone, children }: { by: RefObject<HTMLElement>; onGone: () => void; children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null); const [at, setAt] = useState<Place | null>(null);
  useLayoutEffect(() => { const who = by.current?.getBoundingClientRect(), me = box.current; if (who && me) setAt(placeBubble({ x: who.left, y: who.top, w: who.width, h: who.height }, { w: me.offsetWidth, h: me.offsetHeight }, { w: document.documentElement.clientWidth, h: innerHeight }, NONE)); }, [by, children]);
  useEffect(() => { addEventListener("scroll", onGone, { passive: true, capture: true }); addEventListener("resize", onGone); return () => { removeEventListener("scroll", onGone, { capture: true }); removeEventListener("resize", onGone); }; });
  return createPortal(<span ref={box} role="status" className="pointer-events-none fixed left-0 top-0 z-50 w-max" style={{ maxWidth: bubbleWidth({ w: document.documentElement.clientWidth }, NONE), transform: at ? `translate(${at.x}px, ${at.y}px)` : undefined, visibility: at ? undefined : "hidden" }}><span className="motion-settle relative block rounded-lg border border-edge bg-raised px-3 py-1.5 text-center text-sm">{at && <i className="absolute size-2.5 rotate-45 border-edge bg-raised" style={{ left: at.tail - 5, ...(at.side === "above" ? { bottom: -6, borderRightWidth: 1, borderBottomWidth: 1 } : { top: -6, borderLeftWidth: 1, borderTopWidth: 1 }) }} />}{children}</span></span>, document.body);
}
/** A character that notices the pointer, reacts when tapped, and springs back when dragged. Five taps get the full show. */
export default function Buddy({ look, mood = "idle", size, name, chatty = true, act }: { act?: Act; look: Avatar; mood?: Mood; size: number; name: string; chatty?: boolean }) {
  const [n, setN] = useState(0); const [state, setState] = useState<"rest" | "near" | "held" | "react">("rest"); const [pull, setPull] = useState<[number, number]>([0, 0]); const from = useRef<[number, number] | null>(null); const moved = useRef(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined); const seat = useRef<HTMLSpanElement>(null); const [hush, setHush] = useState(false);
  useEffect(() => () => clearTimeout(t.current), []);
  const party: Act | undefined = !n ? undefined : n % TRICKS.length === 0 ? "win" : n % TRICKS.length === 3 ? "cheer" : undefined; const [feat, face] = TRICKS[(n + TRICKS.length - 1) % TRICKS.length]; const lines = linesFor(look);
  const react = (ms: number) => { setState("react"); clearTimeout(t.current); t.current = setTimeout(() => setState("rest"), ms); };
  const tap = () => { if (moved.current) { moved.current = false; return; } voice(look.kind); if ((n + 1) % TRICKS.length === 0) play("mastered"); setN(n + 1); setHush(false); react((n + 1) % TRICKS.length ? 2200 : 5200); };
  const down = (e: PointerEvent<HTMLButtonElement>) => { if (e.pointerType === "mouse" && e.button !== 0) return; from.current = [e.clientX, e.clientY]; moved.current = false; };
  const move = (e: PointerEvent<HTMLButtonElement>) => { if (!from.current) return; const dx = e.clientX - from.current[0], dy = e.clientY - from.current[1]; if (!moved.current && Math.hypot(dx, dy) < 8) return;
    if (!moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); setState("held"); play("grab"); } const k = 46 / (46 + Math.hypot(dx, dy) * 0.35); setPull([dx * k, dy * k]); };
  const up = () => { from.current = null; if (!moved.current) return; setPull([0, 0]); play("boing"); react(900); setTimeout(() => { moved.current = false; }, 0); };
  const len = Math.hypot(...pull); const squash = Math.min(0.22, len / 400); const shown: Mood = state === "held" ? "surprised" : state === "react" ? (moved.current || len ? "relieved" : face ?? mood) : state === "near" && mood === "idle" ? "curious" : mood;
  return <span ref={seat} className="relative inline-block shrink-0" style={{ width: size, height: size }}>
    <button type="button" onClick={tap} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerEnter={e => e.pointerType === "mouse" && state === "rest" && setState("near")} onPointerLeave={() => state === "near" && setState("rest")} aria-label={`Say hi to ${name}`} style={{ width: size, height: size }} className={`toss rounded-full ${state === "held" ? "held" : ""}`}>
      <Character key={state === "react" ? n : "rest"} look={look} size={size} mood={shown} act={state === "rest" ? act : state === "react" && !(moved.current || len) ? party : undefined} feat={state === "react" && n && !party ? feat : null} style={{ transform: `translate(${pull[0]}px, ${pull[1]}px) rotate(${pull[0] / 8}deg) scale(${1 - squash / 2}, ${1 + squash})` }} /></button>
    {chatty && !hush && state === "react" && n > 0 && <Speech key={n} by={seat} onGone={() => setHush(true)}>{lines[(n - 1) % lines.length]}</Speech>}</span>;
}
