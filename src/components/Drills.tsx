import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { Answer } from "../../shared/grade";
import type { CommandP, LogP, PolicyP, ScenarioRow } from "../../shared/types";
import Icon, { type IconName } from "./Icon";

/** `locked` shows the answer marked in place, after lock-in or in a reviewer's preview. */
type Props<P> = { p: P; value: Answer; locked: boolean; onChange?: (a: Answer) => void };

const MARKS = { hit: ["Correct", "mastered", "s-ok"], gap: ["Missed", "missed", "s-due"], wrong: ["Not this", "close", "s-miss"] } as const satisfies Record<string, readonly [string, IconName, string]>;
type MarkKind = keyof typeof MARKS;
const Mark = ({ k }: { k: MarkKind }) => { const [label, icon, tone] = MARKS[k]; return <span className={`badge ${tone} font-sans motion-settle`}><Icon name={icon} className="size-4" />{label}</span>; };

/** Random order, fixed while the drill is open, so the answer cannot be guessed from its position. */
function useShuffled(n: number) {
  return useMemo(() => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, [n]);
}

function LogDrill({ p, value, locked, onChange }: Props<LogP>) {
  return <ol aria-label="Log lines" className="card overflow-hidden divide-y divide-line font-mono text-sm">{p.lines.map((l, i) => {
    const on = value.includes(i); const key = p.answers.includes(i); const mark: MarkKind | null = !locked ? null : on && key ? "hit" : key ? "gap" : on ? "wrong" : null;
    const text = <><span aria-hidden className="w-5 shrink-0 text-right text-muted">{i + 1}</span><span className="min-w-0 flex-1 break-words">{l}</span></>;
    return <li key={i}>{locked ? <div className={`flex min-h-12 flex-wrap items-center gap-3 px-3 py-2.5 ${mark ? "" : "text-muted"}`}>{text}{mark && <Mark k={mark} />}</div>
      : <button aria-pressed={on} onClick={() => onChange?.(on ? value.filter(x => x !== i) : [...value, i])} data-k={i < 9 ? i + 1 : undefined} className="sweep flex min-h-12 w-full items-start gap-3 px-3 py-3 text-left">{text}</button>}</li>; })}</ol>;
}

type Drag = { token: number; x: number; y: number };
/** Tokens can be tapped, used from the keyboard, or dragged. The answer holds token positions, so repeated tokens work. */
function CommandDrill({ p, value, locked, onChange }: Props<CommandP>) {
  const [drag, setDrag] = useState<Drag | null>(null); const order = useShuffled(p.tokens.length);
  const zone = useRef<HTMLDivElement>(null); const start = useRef<Drag | null>(null); const dragged = useRef(false);
  const set = (a: Answer) => onChange?.(a); const keyOf = (i: number) => { const n = order.indexOf(i) + 1; return n < 10 ? n : undefined; }; // a part keeps its number while others move
  if (locked) {
    const words = value.map(i => p.tokens[i]).join(" "); const ok = [p.answer, ...(p.alternatives ?? [])].some(a => a.join(" ") === words);
    const line = (text: string, k: MarkKind) => <div className="card flex flex-wrap items-center gap-3 p-3 font-mono"><code className="min-w-0 flex-1 break-words">{text}</code><Mark k={k} /></div>;
    return <div className="space-y-2">{line(words, ok ? "hit" : "wrong")}{!ok && line(p.answer.join(" "), "hit")}</div>;
  }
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
    const rest = value.filter(i => i !== s.token);
    if (!inside) { if (rest.length !== value.length) set(rest); return; }
    const chips = [...zone.current!.querySelectorAll<HTMLElement>("[data-token]")].filter(c => Number(c.dataset.token) !== s.token);
    let at = chips.findIndex(c => { const b = c.getBoundingClientRect(); return e.clientY < b.top || (e.clientY <= b.bottom && e.clientX < b.left + b.width / 2); });
    if (at < 0) at = rest.length;
    set([...rest.slice(0, at), s.token, ...rest.slice(at)]);
  };
  const chip = (i: number, verb: "Add" | "Remove", tap: () => void, k?: number) => <button key={i} data-token={i} data-k={k} data-remove={verb === "Remove" || undefined} aria-label={`${verb} ${p.tokens[i]}`} onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}
    onClick={() => { if (!dragged.current) tap(); }} className={`token touch-none select-none motion-settle ${verb === "Remove" ? "on" : ""} ${drag?.token === i ? "opacity-40" : ""}`}>{k && <span aria-hidden className="key mr-2">{k}</span>}{p.tokens[i]}</button>;
  return <div className="space-y-4 font-mono">
    <div ref={zone} role="group" aria-label="Command line" className={`card flex min-h-[4.5rem] flex-wrap items-center gap-2 p-3 ${drag ? "on" : ""}`}>
      <span aria-hidden className="text-muted">$</span>{value.map(i => chip(i, "Remove", () => set(value.filter(x => x !== i))))}
      {!value.length && <span className="font-sans text-muted">Your command goes here</span>}</div>
    <div role="group" aria-label="Available parts" className="flex flex-wrap gap-2">{order.filter(i => !value.includes(i)).map(i => chip(i, "Add", () => set([...value, i]), keyOf(i)))}</div>
    {drag && <span aria-hidden className="token on pointer-events-none fixed z-30" style={{ left: drag.x, top: drag.y, transform: "translate(-50%,-120%)" }}>{p.tokens[drag.token]}</span>}</div>;
}

function PolicyDrill({ p, value, locked, onChange }: Props<PolicyP>) {
  const order = useShuffled(p.options.length);
  return <div role="group" aria-label="Options" className="space-y-2">{order.map((i, n) => {
    const on = value[0] === i; const mark: MarkKind | null = !locked ? null : i === p.answer ? "hit" : on ? "wrong" : null;
    return locked ? <div key={i} className={`card flex min-h-14 flex-wrap items-center gap-3 px-4 py-3 ${mark ? "" : "text-muted"}`}><span className="min-w-0 flex-1">{p.options[i]}</span>{mark && <Mark k={mark} />}</div>
      : <button key={i} aria-pressed={on} onClick={() => onChange?.([i])} data-k={n + 1} className={`token min-h-14 w-full gap-3 rounded-2xl px-4 py-3 ${on ? "on" : ""}`}><span aria-hidden className="key">{n + 1}</span>{p.options[i]}</button>; })}</div>;
}

export default function Drill({ s, ...rest }: { s: ScenarioRow } & Omit<Props<never>, "p">) {
  if (s.kind === "log") return <LogDrill p={s.payload} {...rest} />;
  if (s.kind === "command") return <CommandDrill p={s.payload} {...rest} />;
  return <PolicyDrill p={s.payload} {...rest} />;
}
