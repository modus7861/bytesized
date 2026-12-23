import { useEffect, useRef, useState } from "react";
import type { Avatar } from "../../shared/avatar";
import { play } from "../lib/sound";
import Character, { type Feat, type Mood } from "./Character";

const TRICKS: [Feat, Mood | null][] = [["hop", null], ["wiggle", "surprised"], ["spin", null], ["peek", "surprised"], ["hop", "celebrating"]];
/** A character that reacts when tapped. Five quick taps get the full show. */
export default function Buddy({ look, mood = "idle", size, name }: { look: Avatar; mood?: Mood; size: number; name: string }) {
  const [n, setN] = useState(0); const [on, setOn] = useState(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const [feat, face] = TRICKS[(n + TRICKS.length - 1) % TRICKS.length]; const finale = n > 0 && n % TRICKS.length === 0;
  const tap = () => { play(finale || (n + 1) % TRICKS.length ? "boop" : "mastered"); setN(n + 1); setOn(true); clearTimeout(t.current); t.current = setTimeout(() => setOn(false), finale ? 1700 : 1100); };
  return <button type="button" onClick={tap} aria-label={`Say hi to ${name}`} style={{ width: size, height: size }} className="shrink-0 touch-manipulation rounded-full"><Character key={on ? n : "rest"} look={look} size={size} mood={on && face ? face : mood} feat={on ? feat : null} /></button>;
}
