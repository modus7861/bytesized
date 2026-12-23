import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { CommandP, LogP, PolicyP } from "../../shared/types";

type Done = (ok: boolean) => void;
type Props<P> = { p: P; onDone: Done; initial?: unknown; onChange?: (s: number[]) => void };

const ints = (v: unknown, max: number) => Array.isArray(v) && v.every(x => Number.isInteger(x) && x >= 0 && x < max) ? (v as number[]) : [];
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every(x => b.includes(x));
/** Random order, fixed for as long as the drill is open. Stops learners from picking the answer by its position. */
function useShuffled(n: number) {
  return useMemo(() => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, [n]);
}

export function LogDrill({ p, onDone, initial, onChange }: Props<LogP>) {
  const [sel, setSel] = useState<number[]>(() => ints(initial, p.lines.length));
  const toggle = (i: number) => { const n = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]; setSel(n); onChange?.(n); };
  return <div><p className="mb-3">{p.prompt}</p>
    <div className="overflow-x-auto" role="group" aria-label="Log lines"><ul className="font-mono text-sm space-y-1 min-w-full w-max">{p.lines.map((l, i) =>
      <li key={i}><button aria-pressed={sel.includes(i)} onClick={() => toggle(i)} className={`token w-full whitespace-nowrap ${sel.includes(i) ? "on" : ""}`}>{l}</button></li>)}</ul></div>
    <button disabled={!sel.length} className={"btn btn-primary mt-4 w-full sm:w-auto"} onClick={() => onDone(sameSet(sel, p.answers))}>Check highlights</button></div>;
}

type Drag = { token: number; x: number; y: number };
/** Tokens can be tapped, used from the keyboard, or dragged with a finger or mouse. State holds token positions, so repeated tokens work. */
export function CommandDrill({ p, onDone, initial, onChange }: Props<CommandP>) {
  const [built, setBuilt] = useState<number[]>(() => ints(initial, p.tokens.length));
  const [drag, setDrag] = useState<Drag | null>(null);
  const order = useShuffled(p.tokens.length);
  const zone = useRef<HTMLDivElement>(null); const start = useRef<Drag | null>(null); const dragged = useRef(false);
  const upd = (n: number[]) => { setBuilt(n); onChange?.(n); };
  const free = order.filter(i => !built.includes(i));

  const down = (token: number) => (e: PointerEvent<HTMLButtonElement>) => { if (e.button !== 0) return; start.current = { token, x: e.clientX, y: e.clientY }; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    const s = start.current; if (!s) return;
    if (!dragged.current && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return;
    dragged.current = true; setDrag({ token: s.token, x: e.clientX, y: e.clientY });
  };
  const cancel = () => { start.current = null; setDrag(null); };
  const up = (e: PointerEvent) => {
    const s = start.current; cancel(); if (!s || !dragged.current) return;
    setTimeout(() => { dragged.current = false; }, 0); // the click that follows a drag is ignored
    const r = zone.current!.getBoundingClientRect(); const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const rest = built.filter(i => i !== s.token);
    if (!inside) { if (rest.length !== built.length) upd(rest); return; }
    const chips = [...zone.current!.querySelectorAll<HTMLElement>("[data-token]")].filter(c => Number(c.dataset.token) !== s.token);
    let at = chips.findIndex(c => { const b = c.getBoundingClientRect(); return e.clientY < b.top || (e.clientY <= b.bottom && e.clientX < b.left + b.width / 2); });
    if (at < 0) at = rest.length;
    upd([...rest.slice(0, at), s.token, ...rest.slice(at)]);
  };
  const chip = (i: number, label: string, tap: () => void) => <button key={i} data-token={i} aria-label={label} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
    onClick={() => { if (!dragged.current) tap(); }} className={`token touch-none select-none ${drag?.token === i ? "opacity-40" : ""}`}>{p.tokens[i]}</button>;

  const words = built.map(i => p.tokens[i]).join(" ");
  return <div><p className="mb-3">{p.prompt}</p>
    <div ref={zone} role="group" aria-label="Command line" className="min-h-16 p-2 rounded-lg border-2 border-dashed border-muted font-mono flex flex-wrap gap-2 items-start">
      {built.map(i => chip(i, `Remove ${p.tokens[i]}`, () => upd(built.filter(x => x !== i))))}
      {!built.length && <span className="opacity-70">Drag or tap tokens</span>}</div>
    <div role="group" aria-label="Available tokens" className="flex flex-wrap gap-2 mt-3 font-mono">{free.map(i => chip(i, `Add ${p.tokens[i]}`, () => upd([...built, i])))}</div>
    {drag && <span aria-hidden className={"token on fixed z-10 pointer-events-none font-mono"} style={{ left: drag.x, top: drag.y, transform: "translate(-50%,-120%)" }}>{p.tokens[drag.token]}</span>}
    <button disabled={!built.length} className={"btn btn-primary mt-4 w-full sm:w-auto"} onClick={() => onDone([p.answer, ...(p.alternatives ?? [])].some(a => a.join(" ") === words))}>Run command</button></div>;
}

export function PolicyDrill({ p, onDone, initial, onChange }: Props<PolicyP>) {
  const [c, setC] = useState<number | null>(() => ints(initial, p.options.length)[0] ?? null);
  const order = useShuffled(p.options.length);
  return <div><p className="mb-3">{p.prompt}</p>
    <div role="group" aria-label="Policy options" className="space-y-2">{order.map(i =>
      <button key={i} aria-pressed={c === i} onClick={() => { setC(i); onChange?.([i]); }} className={`token py-2 w-full ${c === i ? "on" : ""}`}>{p.options[i]}</button>)}</div>
    <button disabled={c === null} className={"btn btn-primary mt-4 w-full sm:w-auto"} onClick={() => onDone(c === p.answer)}>Apply policy</button></div>;
}
