import { createContext, type PointerEvent, type ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import { seeded, shuffle } from "@bytesized/shared/compose";
import { blanks, spoken } from "@bytesized/shared/clue";
import { isCorrect, wording, type Answer } from "@bytesized/shared/grade";
import type { CommandP, FillP, LogP, MatchP, ScenarioRow, SequenceP } from "@bytesized/shared/types";
import Icon, { type IconName } from "./Icon";

/** `locked` shows the answer marked in place, after lock-in or in a reviewer's preview. */
type Props<P> = { p: P; value: Answer; locked: boolean; onChange?: (a: Answer) => void };

const MARKS = { hit: ["Correct", "mastered", "s-ok"], gap: ["Missed", "missed", "s-due"], wrong: ["Not this", "close", "s-miss"] } as const satisfies Record<string, readonly [string, IconName, string]>;
type MarkKind = keyof typeof MARKS;
const Mark = ({ k }: { k: MarkKind }) => { const [label, icon, tone] = MARKS[k]; return <span className={`badge ${tone} font-sans motion-settle`}><Icon name={icon} className="size-4" />{label}</span>; };

/** What a drill remembers beside the answer. The seed keeps every shuffled list in the same order when a learner comes back. */
export type Memory = { seed: string; hint?: boolean; onHint?: () => void };
export const DrillMemory = createContext<Memory>({ seed: "preview" });
/** Shuffled, so position never gives an answer away. Never the original order. */
function useShuffled(n: number, part = "") {
  const { seed } = useContext(DrillMemory);
  return useMemo(() => { const from = Array.from({ length: n }, (_, i) => i); const r = seeded(`${seed}${part}`); let a = shuffle(from, r); for (let k = 0; k < 20 && n > 2 && a.every((x, i) => x === i); k++) a = shuffle(from, r); return a; }, [n, seed, part]);
}

function LogDrill({ p, value, locked, onChange }: Props<LogP>) {
  return <ol aria-label="Log lines" className="card overflow-hidden divide-y divide-line font-mono text-sm">{p.lines.map((l, i) => {
    const on = value.includes(i); const key = p.answers.includes(i); const mark: MarkKind | null = !locked ? null : on && key ? "hit" : key ? "gap" : on ? "wrong" : null;
    const text = <><span aria-hidden className="w-5 shrink-0 text-right text-muted">{i + 1}</span><span className="min-w-0 flex-1 break-words">{l}</span></>;
    return <li key={i}>{locked ? <div className={`flex min-h-12 flex-wrap items-center gap-3 px-3 py-2.5 ${mark ? "" : "text-muted"}`}>{text}{mark && <Mark k={mark} />}{p.why?.[i] && <p className="w-full pl-8 font-sans text-muted">{p.why[i]}</p>}</div>
      : <button aria-pressed={on} onClick={() => onChange?.(on ? value.filter(x => x !== i) : [...value, i])} data-k={i < 9 ? i + 1 : undefined} className="sweep flex min-h-12 w-full items-start gap-3 px-3 py-3 text-left">{text}</button>}</li>; })}</ol>;
}

type Drag = { token: number; x: number; y: number };
/** Tokens can be tapped, used from the keyboard, or dragged. The answer holds token positions, so repeated tokens work. */
function CommandDrill({ p, value, locked, onChange }: Props<CommandP>) {
  const [drag, setDrag] = useState<Drag | null>(null); const order = useShuffled(p.tokens.length);
  const zone = useRef<HTMLDivElement>(null); const start = useRef<Drag | null>(null); const dragged = useRef(false);
  const set = (a: Answer) => onChange?.(a); const keyOf = (i: number) => { const n = order.indexOf(i) + 1; return n < 10 ? n : undefined; }; // a part keeps its number while others move
  if (locked) {
    const words = value.map(i => p.tokens[i as number]).join(" "); const ok = [p.answer, ...(p.alternatives ?? [])].some(a => a.join(" ") === words);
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
    onClick={() => { if (!dragged.current) tap(); }} className={`token max-w-full touch-none select-none break-all motion-settle ${verb === "Remove" ? "on" : ""} ${drag?.token === i ? "opacity-40" : ""}`}>{k && <span aria-hidden className="key mr-2">{k}</span>}{p.tokens[i]}</button>;
  return <div className="space-y-4 font-mono">
    <div ref={zone} role="group" aria-label="Your answer" className={`card flex min-h-[4.5rem] flex-wrap items-center gap-2 p-3 ${drag ? "on" : ""}`}>
      {value.map(i => chip(i as number, "Remove", () => set(value.filter(x => x !== i))))}{!value.length && <span className="font-sans text-muted">Parts go here, in order</span>}</div>
    <div role="group" aria-label="Available parts" className="flex flex-wrap gap-2">{order.filter(i => !value.includes(i)).map(i => chip(i, "Add", () => set([...value, i]), keyOf(i)))}</div>
    {drag && <span aria-hidden className="token on pointer-events-none fixed z-30" style={{ left: drag.x, top: drag.y, transform: "translate(-50%,-120%)" }}>{p.tokens[drag.token]}</span>}</div>;
}

/** One list for single choice, multiple choice and situation mapping. After lock-in every option says why. */
function Options({ options, right, why, value, locked, multi, onChange }: { options: string[]; right: number[]; why?: string[]; value: Answer; locked: boolean; multi: boolean; onChange?: (a: Answer) => void }) {
  const order = useShuffled(options.length);
  return <div role="group" aria-label={multi ? "Options, pick every correct one" : "Options"} className="space-y-2">{order.map((i, n) => {
    const on = value.includes(i); const key = right.includes(i); const mark: MarkKind | null = !locked ? null : key && (on || !multi) ? "hit" : key ? "gap" : on ? "wrong" : null;
    return locked ? <div key={i} className="card px-4 py-3"><div className={`flex flex-wrap items-center gap-3 ${mark ? "font-bold" : "text-muted"}`}><span className="min-w-0 flex-1">{options[i]}</span>{mark && <Mark k={mark} />}</div>{why?.[i] && <p className="mt-1 text-sm text-muted">{why[i]}</p>}</div>
      : <button key={i} aria-pressed={on} onClick={() => onChange?.(multi ? (on ? value.filter(x => x !== i) : [...value, i]) : [i])} data-k={n + 1} className={`token min-h-14 w-full gap-3 rounded-xl px-4 py-3 ${on ? "on" : ""}`}><span aria-hidden className="key">{n + 1}</span>
        <span aria-hidden className={`grid size-5 shrink-0 place-items-center border-2 ${multi ? "rounded" : "rounded-full"} ${on ? "border-primary bg-primary text-on-primary" : "border-edge"}`}>{on && <Icon name="mastered" className="size-4" />}</span><span className="min-w-0 flex-1">{options[i]}</span></button>; })}</div>;
}

/** Tap a row, then its term. The next empty row is chosen for you, so a run of taps fills the board. */
function MatchDrill({ p, value, locked, onChange }: Props<MatchP>) {
  const n = p.pairs.length; const rows = useShuffled(n, "rows"); const terms = useShuffled(n, "terms"); const v = value.length === n ? value : Array(n).fill(-1); const [at, setAt] = useState<number | null>(null); const active = at ?? rows.find(i => v[i] === -1) ?? null;
  const give = (t: number) => { if (active === null) return; const next = v.map(x => (x === t ? -1 : x)); next[active] = t; setAt(null); onChange?.(next); };
  return <div className="space-y-4"><ol aria-label="Pairs" className="space-y-2">{rows.map(i => { const got = v[i] as number; const right = got === i || p.pairs[got]?.[1] === p.pairs[i][1];
      const body = <><span className="min-w-0 flex-1">{p.pairs[i][0]}</span>{got >= 0 ? <b key={got} className="motion-settle rounded bg-tint px-2 py-1 text-ink">{p.pairs[got][1]}</b> : <span className="rounded border border-dashed border-edge px-3 py-1 text-sm text-muted">{active === i && !locked ? "Pick below" : "Empty"}</span>}</>;
      return <li key={i}>{locked ? <div className="card flex flex-wrap items-center gap-3 px-4 py-3">{body}<Mark k={right ? "hit" : "wrong"} />{!right && <p className="w-full text-sm font-bold text-ok">Answer: {p.pairs[i][1]}</p>}</div>
        : <button aria-pressed={active === i} onClick={() => { setAt(i); if (got >= 0) onChange?.(v.map((x, k) => (k === i ? -1 : x))); }} className={`token w-full flex-wrap gap-3 px-4 py-3 ${active === i ? "on" : ""}`}>{body}</button>}</li>; })}</ol>
    {!locked && <div role="group" aria-label="Terms" className="flex flex-wrap gap-2">{terms.map((t, k) => <button key={t} data-k={k + 1} disabled={v.includes(t)} onClick={() => give(t)} className={`token font-bold ${v.includes(t) ? "invisible" : ""}`}><span aria-hidden className="key mr-2">{k + 1}</span>{p.pairs[t][1]}</button>)}</div>}</div>;
}

function TruthDrill({ claim, truth, value, locked, onChange }: { claim: string; truth: boolean; value: Answer; locked: boolean; onChange?: (a: Answer) => void }) {
  return <div className="space-y-4"><blockquote className="card border-l-4 border-l-cobalt p-5 text-xl leading-snug">{claim}</blockquote>
    <div role="group" aria-label="Myth or reality" className="grid grid-cols-2 gap-3">{([[0, "Myth", "close"], [1, "Reality", "mastered"]] as const).map(([v, label, icon], k) => { const on = value[0] === v; const key = Number(truth) === v;
      return locked ? <div key={v} className={`card flex min-h-20 flex-wrap items-center justify-center gap-2 p-3 text-lg font-bold ${key || on ? "" : "text-muted"}`}>{label}{key ? <Mark k="hit" /> : on ? <Mark k="wrong" /> : null}</div>
        : <button key={v} data-k={k + 1} aria-pressed={on} onClick={() => onChange?.([v])} className={`btn min-h-20 text-lg ${on ? "on" : ""}`}><Icon name={icon} />{label}</button>; })}</div></div>;
}

/** Drag a step by its handle, or use the arrows. */
function SequenceDrill({ p, value, locked, onChange }: Props<SequenceP>) {
  const first = useShuffled(p.steps.length); const v = (value.length ? value : first) as number[]; const list = useRef<HTMLOListElement>(null); const [held, setHeld] = useState<number | null>(null);
  const swap = (from: number, to: number) => { if (to < 0 || to >= v.length || from === to) return; const next = [...v]; const [x] = next.splice(from, 1); next.splice(to, 0, x); onChange?.(next); };
  const move = (e: PointerEvent) => { if (held === null) return; const boxes = [...list.current!.children].map(c => c.getBoundingClientRect()); const from = v.indexOf(held); const to = boxes.findIndex(b => e.clientY < b.top + b.height / 2 + (e.clientY > boxes[from].top ? b.height / 2 : 0)); swap(from, to < 0 ? v.length - 1 : to); };
  if (locked) return <ol className="space-y-2">{v.map((s, i) => <li key={s} className="card flex flex-wrap items-center gap-3 px-4 py-3"><b className="w-6 text-center font-display text-xl">{i + 1}</b><span className="min-w-0 flex-1">{p.steps[s]}</span><Mark k={s === i ? "hit" : "wrong"} />{s !== i && <span className="w-full pl-9 text-sm text-ok">Step {i + 1} is: {p.steps[i]}</span>}</li>)}</ol>;
  return <ol ref={list} aria-label="Steps" className="space-y-2">{v.map((s, i) => <li key={s} className={`card flex items-center gap-2 py-1 pl-1 pr-2 ${held === s ? "on" : ""}`}>
    <span aria-hidden onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(s); }} onPointerMove={move} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)} className="grid h-12 w-9 shrink-0 cursor-grab touch-none place-items-center text-muted"><Icon name="grip" /></span>
    <b className="w-5 shrink-0 text-center font-display text-xl">{i + 1}</b><span className="min-w-0 flex-1 py-2">{p.steps[s]}</span>
    <button aria-label={`Move up: ${p.steps[s]}`} disabled={i === 0} onClick={() => swap(i, i - 1)} className="press grid size-11 shrink-0 place-items-center rounded-lg disabled:opacity-30"><Icon name="up" className="size-5" /></button>
    <button aria-label={`Move down: ${p.steps[s]}`} disabled={i === v.length - 1} onClick={() => swap(i, i + 1)} className="press grid size-11 shrink-0 place-items-center rounded-lg disabled:opacity-30"><Icon name="down" className="size-5" /></button></li>)}</ol>;
}

function FillDrill({ p, value, locked, ok, onChange }: Props<FillP> & { ok: boolean }) {
  const memory = useContext(DrillMemory); const [hint, setHint] = useState(!!memory.hint); const [a, b] = p.text.split("___"); const box = useRef<HTMLInputElement>(null); const typed = String(value[0] ?? "");
  useEffect(() => { if (!locked && matchMedia("(hover: hover) and (min-width: 768px)").matches) box.current?.focus({ preventScroll: true }); }, [locked]); // on phones the keyboard would cover the question
  const blank: ReactNode = <b className={`mx-1 inline-block min-w-16 border-b-2 px-1 text-center ${locked ? (ok ? "border-phosphor text-ok" : "border-coral text-miss") : "border-primary text-primary"}`}>{typed || "\u00a0"}</b>; const words = locked ? [] : blanks(p.accept[0], memory.seed, typed, hint); const exact = locked && ok ? wording(typed, p.accept) : null;
  const gaps: ReactNode = <><span className="sr-only">{spoken(words)}</span><b aria-hidden data-blanks>{words.map((x, i) => <span key={i}>{i > 0 && " \u00a0 "}<span className="whitespace-nowrap">{x.map((c, k) => <span key={k} className={c.as === "typed" ? "text-primary" : c.as === "blank" ? "text-muted" : ""}>{k > 0 && "\u00a0"}{c.ch}</span>)}</span></span>)}</b></>;
  return <div className="space-y-4"><p className="card whitespace-pre-wrap break-words p-5 font-mono leading-relaxed">{a}{words.length ? gaps : blank}{b}</p>
    {locked ? <div className="flex flex-wrap items-center gap-3"><Mark k={ok ? "hit" : "wrong"} />{!ok && <p>Answer: <b className="font-mono text-ok">{p.accept[0]}</b></p>}{exact && <p>Exact wording: <b className="font-mono text-ok">{exact}</b></p>}</div>
      : <div className="space-y-2"><label className="block font-bold" htmlFor="fill">Your answer</label><input id="fill" ref={box} className="field max-w-md font-mono" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={80} value={typed} onChange={e => onChange?.(e.target.value ? [e.target.value] : [])} onKeyDown={e => { if (e.key === "Enter") document.querySelector<HTMLElement>("[data-lock]")?.focus(); }} />
        {p.hint && (hint ? <p className="motion-reveal text-muted">{p.hint}</p> : <button className="link" onClick={() => { setHint(true); memory.onHint?.(); }}>Give me a hint</button>)}</div>}</div>;
}

export default function Drill({ s, ...rest }: { s: ScenarioRow } & Omit<Props<never>, "p">) {
  switch (s.kind) {
    case "log": return <LogDrill p={s.payload} {...rest} />;
    case "command": return <CommandDrill p={s.payload} {...rest} />;
    case "policy": return <Options options={s.payload.options} right={s.payload.answers ?? [s.payload.answer]} why={s.payload.why} multi={!!s.payload.answers} {...rest} />;
    case "map": return <div className="space-y-4"><blockquote className="card border-l-4 border-l-cobalt p-5"><p className="mb-1 text-sm font-bold text-muted">{s.payload.from === "situation" ? "Situation" : "Definition"}</p><p className="text-lg">{s.payload.clue}</p></blockquote><Options options={s.payload.options} right={[s.payload.answer]} why={s.payload.why} multi={false} {...rest} /></div>;
    case "match": return <MatchDrill p={s.payload} {...rest} />;
    case "truth": return <TruthDrill claim={s.payload.claim} truth={s.payload.answer} {...rest} />;
    case "sequence": return <SequenceDrill p={s.payload} {...rest} />;
    case "fill": return <FillDrill p={s.payload} ok={isCorrect(s, rest.value)} {...rest} />;
  }
}
