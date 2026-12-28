import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Avatar } from "@bytesized/shared/avatar";
import type { Cue } from "@bytesized/shared/art/cues";
import { bitAt, BITS, callAt, camAt, DEPTH, FINISH, GATE, heroAt, lean, NEAR, raysAt, RAYS, ribbonAt, ringAt, runAt, rushAt, SCENES, STAGE, SURF, type Finish as How, type Script, type Shape } from "@bytesized/shared/art/finish";
import type { Token } from "@bytesized/shared/copy/tokens";
import { play, voice } from "../lib/sound";
import Character, { type Mood } from "./Character";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches; const paint = (t: Token) => `rgb(var(--${t}))`;
type Look = { transform: string; opacity?: number }; type Move = (s: Script, p: number) => Look;
const world: Move = (s, p) => { const [rx, ry, rz, z, x, y] = camAt(s, p); return { transform: `perspective(700px) translate(${x}px, ${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${rz}deg) scale(${z})` }; };
const far = (from: number, by: number, turn: number): Move => (s, p) => ({ transform: `translateX(${from - runAt(s, p) * by + lean(s, p, turn)}px)` });
const LAYER = { back: far(-120, DEPTH.back, 0.8), mid: far(-90, DEPTH.mid, 0.2), near: far(-60, DEPTH.near, -0.6), gate: far(DEPTH.gate, DEPTH.gate, 0) };
const hero: Move = (s, p) => { const [x, y, r, w, h] = heroAt(s, p); return { transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${w}, ${h})` }; };
const ribbon = (side: 1 | -1): Move => (s, p) => { const [r, x, o] = ribbonAt(s, p); return { transform: `translate(${-side * x}px, 0) rotate(${side * r}deg)`, opacity: o }; };
const rush = (i: number): Move => (s, p) => { const [x, o] = rushAt(s, p, i); return { transform: `translateX(${x}px)`, opacity: p >= 1 ? 0 : o }; };
const bit = (i: number, n: number): Move => (s, p) => { const [x, y, r, z, o] = bitAt(s, p, i, n); return { transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${z})`, opacity: o }; };
const ring: Move = (s, p) => { const [z, o] = ringAt(s, p); return { transform: `scale(${z}, ${z * 0.26})`, opacity: o }; }; const rays: Move = (s, p) => { const [r, z, o] = raysAt(s, p); return { transform: `rotate(${r}deg) scale(${z})`, opacity: o }; };
const call: Move = (s, p) => { const [z, r, o] = callAt(s, p); return { transform: `rotate(${r}deg) scale(${z})`, opacity: o }; };

/** One moving layer. It rests where the show ends, so nothing is missing when movement is off. */
function Layer({ s, move, take, step = 40, className = "", style, children }: { s: Script; move: Move; /** Counts the showings. */ take: number; step?: number; className?: string; style?: CSSProperties; children?: React.ReactNode }) {
  const at = useRef<HTMLDivElement>(null); useEffect(() => { if (still()) return; const n = Math.ceil(s.ms / step); const film = at.current?.animate?.(Array.from({ length: n + 1 }, (_, i) => move(s, i / n) as unknown as Keyframe), { duration: s.ms, easing: "linear", fill: "backwards" }); return () => film?.cancel(); }, [take, s]); // eslint-disable-line react-hooks/exhaustive-deps -- the moves themselves never change
  return <div ref={at} className={`absolute ${className}`} style={{ ...style, ...move(s, 1) }}>{children}</div>;
}
const Art = ({ shapes, w, h }: { shapes: Shape[]; w: number; h: number }) => <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block overflow-visible">{shapes.map((x, i) => <path key={i} d={x.d} fill={paint(x.f)} opacity={x.o} />)}</svg>;

/** The learner's character crosses the finish line in its own way. A click plays it again. */
export default function Finish({ look, how, sign, cue, mood }: { look: Avatar; how: How; sign: string; cue: Cue; mood: Mood }) {
  const show = FINISH[look.kind]; const s = show[how]; const scene = SCENES[show.scene]; const [take, setTake] = useState(0); const [landed, setLanded] = useState(still); const box = useRef<HTMLButtonElement>(null); const [u, setU] = useState(1); const { floor, hero: size, gate } = STAGE; const n = how === "perfect" ? 20 : 12;
  useLayoutEffect(() => { const el = box.current; if (!el) return; const fit = () => setU(el.clientWidth / STAGE.w); fit(); const eye = new ResizeObserver(fit); eye.observe(el); return () => eye.disconnect(); }, []);
  useEffect(() => { if (still()) { play(cue); return; } setLanded(false); play("beam"); const at = (p: number, f: () => void) => setTimeout(f, s.ms * p); const all = [at(s.cross, () => play("grab")), at(s.hit, () => { setLanded(true); play(cue); }), at(Math.min(1, s.hit + 900 / s.ms), () => voice(look.kind))]; return () => all.forEach(clearTimeout); }, [take]); // eslint-disable-line react-hooks/exhaustive-deps -- one show, one set of sounds
  const layer = { s, take };
  return <button ref={box} type="button" onClick={() => { if (landed) setTake(take + 1); }} aria-label={`${s.call}. Play the finish again`} className="finish relative block w-full max-w-md overflow-hidden rounded-2xl border border-line" style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}`, background: paint(scene.sky) }}>
    <div aria-hidden className="absolute left-0 top-0 origin-top-left" style={{ width: STAGE.w, height: STAGE.h, transform: `scale(${u})` }}>
      <Layer {...layer} move={world} className="inset-0"><Layer {...layer} move={LAYER.back} className="left-0 top-0"><Art shapes={scene.back} w={720} h={STAGE.h} /></Layer><Layer {...layer} move={LAYER.mid} className="left-0 top-0"><Art shapes={scene.mid} w={720} h={STAGE.h} /></Layer>
        <div className="absolute" style={{ left: -200, width: 760, top: floor - 6, height: 140, background: paint(scene.floor) }} /><Layer {...layer} move={LAYER.near} className="left-0" style={{ top: floor + 8 }}><Art shapes={NEAR} w={960} h={40} /></Layer>
        {how === "perfect" && <Layer {...layer} move={rays} style={{ left: -20, top: floor - 60 - 200 }}><svg width={400} height={400} viewBox="0 0 400 400"><path d={RAYS} fill={paint("amber")} /></svg></Layer>}
        <Layer {...layer} move={LAYER.gate} style={{ left: 180 - gate.w / 2, top: floor - gate.h, width: gate.w, height: gate.h }}><Art shapes={GATE} w={gate.w} h={gate.h} /><b className="absolute inset-x-1 top-0 truncate text-center font-display text-xl leading-[38px] text-on-cobalt">{sign}</b>
          <Layer {...layer} move={ribbon(1)} className="bg-coral" style={{ left: 18, top: 92, width: 70, height: 10, transformOrigin: "left center" }} /><Layer {...layer} move={ribbon(-1)} className="bg-coral" style={{ left: 88, top: 92, width: 70, height: 10, transformOrigin: "right center" }} /></Layer>
        <Layer {...layer} move={ring} className="rounded-full border-[6px] border-amber" style={{ left: 80, top: floor - 100, width: 200, height: 200 }} />
        <Layer {...layer} move={hero} style={{ left: 180 - size / 2, top: floor - size + 6, width: size, height: size }}><Character look={look} size={size} mood={mood} act={landed ? how : "run"} /></Layer>
        {show.scene === "sea" && <Layer {...layer} move={LAYER.near} className="left-0 opacity-70" style={{ top: floor - 16 }}><Art shapes={SURF} w={960} h={120} /></Layer>}</Layer>
      {s.rush > 0 && Array.from({ length: 8 }, (_, i) => <Layer key={i} {...layer} step={16} move={rush(i)} className="rounded-full bg-on-rail" style={{ left: 0, top: 26 + ((i * 67) % 176), width: 60 + (i % 3) * 44, height: 2 + (i % 2) }} />)}
      {Array.from({ length: n }, (_, i) => <Layer key={i} {...layer} move={bit(i, n)} style={{ left: 172, top: floor - 34, width: 16, height: 16 }}><svg width={16} height={16} viewBox="0 0 20 20"><path d={BITS[show.bit]} fillRule="evenodd" fill={paint(show.colors[i % show.colors.length])} /></svg></Layer>)}
      <Layer {...layer} move={call} className="inset-x-3 top-2 flex justify-center"><span className={`max-w-full truncate rounded-lg px-3 py-1 font-display font-bold leading-tight ${how === "perfect" ? "bg-amber text-2xl text-on-fill" : "bg-rail text-lg text-on-rail"}`}>{s.call}</span></Layer></div></button>;
}
