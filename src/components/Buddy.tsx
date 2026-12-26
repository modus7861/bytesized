import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { Avatar } from "@bytesized/shared/avatar";
import { play, voice } from "../lib/sound";
import Character, { type Act, CREW, type Feat, type Mood } from "./Character";

const TRICKS: [Feat, Mood | null][] = [["hop", "proud"], ["wiggle", "surprised"], ["spin", null], ["peek", "curious"], ["hop", "hyped"]];
const linesFor = (look: Avatar) => CREW[look.kind].chat;
/** A character that notices the pointer, reacts when tapped, and springs back when dragged. Five taps get the full show. */
export default function Buddy({ look, mood = "idle", size, name, chatty = true, act }: { act?: Act; look: Avatar; mood?: Mood; size: number; name: string; chatty?: boolean }) {
  const [n, setN] = useState(0); const [state, setState] = useState<"rest" | "near" | "held" | "react">("rest"); const [pull, setPull] = useState<[number, number]>([0, 0]); const from = useRef<[number, number] | null>(null); const moved = useRef(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const party: Act | undefined = !n ? undefined : n % TRICKS.length === 0 ? "win" : n % TRICKS.length === 3 ? "cheer" : undefined; const [feat, face] = TRICKS[(n + TRICKS.length - 1) % TRICKS.length]; const lines = linesFor(look);
  const react = (ms: number) => { setState("react"); clearTimeout(t.current); t.current = setTimeout(() => setState("rest"), ms); };
  const tap = () => { if (moved.current) { moved.current = false; return; } voice(look.kind); if ((n + 1) % TRICKS.length === 0) play("mastered"); setN(n + 1); react((n + 1) % TRICKS.length ? 2200 : 5200); };
  const down = (e: PointerEvent<HTMLButtonElement>) => { if (e.pointerType === "mouse" && e.button !== 0) return; from.current = [e.clientX, e.clientY]; moved.current = false; };
  const move = (e: PointerEvent<HTMLButtonElement>) => { if (!from.current) return; const dx = e.clientX - from.current[0], dy = e.clientY - from.current[1]; if (!moved.current && Math.hypot(dx, dy) < 8) return;
    if (!moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); setState("held"); play("grab"); } const k = 46 / (46 + Math.hypot(dx, dy) * 0.35); setPull([dx * k, dy * k]); };
  const up = () => { from.current = null; if (!moved.current) return; setPull([0, 0]); play("boing"); react(900); setTimeout(() => { moved.current = false; }, 0); };
  const len = Math.hypot(...pull); const squash = Math.min(0.22, len / 400); const shown: Mood = state === "held" ? "surprised" : state === "react" ? (moved.current || len ? "relieved" : face ?? mood) : state === "near" && mood === "idle" ? "curious" : mood;
  return <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
    <button type="button" onClick={tap} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerEnter={e => e.pointerType === "mouse" && state === "rest" && setState("near")} onPointerLeave={() => state === "near" && setState("rest")} aria-label={`Say hi to ${name}`} style={{ width: size, height: size }} className={`toss rounded-full ${state === "held" ? "held" : ""}`}>
      <Character key={state === "react" ? n : "rest"} look={look} size={size} mood={shown} act={state === "rest" ? act : state === "react" && !(moved.current || len) ? party : undefined} feat={state === "react" && n && !party ? feat : null} style={{ transform: `translate(${pull[0]}px, ${pull[1]}px) rotate(${pull[0] / 8}deg) scale(${1 - squash / 2}, ${1 + squash})` }} /></button>
    {chatty && state === "react" && n > 0 && <span key={n} role="status" className="motion-settle pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 w-max max-w-[11rem] -translate-x-1/2 rounded-lg border border-line bg-raised px-3 py-1.5 text-center text-sm">{lines[(n - 1) % lines.length]}</span>}</span>;
}
