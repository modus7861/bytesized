import { createContext, type ReactNode, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import { tick } from "~/ui/touch";
import { type LayoutChangeEvent, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { seeded, shuffle } from "@bytesized/shared/compose";
import { blanks, spoken } from "@bytesized/shared/clue";
import { isCorrect, wording, type Answer } from "@bytesized/shared/grade";
import type { CommandP, FillP, LogP, MatchP, ScenarioRow, SequenceP } from "@bytesized/shared/types";
import { Btn, Field, Grid, Icon, type IconName, Link, Press, Reveal, Row, type Seat, T, V } from "~/ui/kit";
import { Badge } from "./Status";

/** `locked` shows the answer marked in place, after lock-in or in a reviewer's preview. */
type Props<P> = { p: P; value: Answer; locked: boolean; onChange?: (a: Answer) => void };
const MARKS = { hit: ["Correct", "mastered", "s-ok"], gap: ["Missed", "missed", "s-due"], wrong: ["Not this", "close", "s-miss"] } as const satisfies Record<string, readonly [string, IconName, string]>;
type MarkKind = keyof typeof MARKS;
const Mark = ({ k, left }: { k: MarkKind; left?: boolean }) => { const [label, icon, tone] = MARKS[k]; return <Reveal kind="settle" c={left ? "self-start" : ""}><Badge tone={tone} icon={icon} c="font-sans self-center">{label}</Badge></Reveal>; };

/** What a drill remembers beside the answer. The seed keeps every shuffled list in the same order when a learner comes back. */
export type Memory = { seed: string; hint?: boolean; onHint?: () => void };
export const DrillMemory = createContext<Memory>({ seed: "preview" });
/** Shuffled, so position never gives an answer away. Never the original order. */
function useShuffled(n: number, part = "") { const { seed } = useContext(DrillMemory); return useMemo(() => { const from = Array.from({ length: n }, (_, i) => i); const r = seeded(`${seed}${part}`); let a = shuffle(from, r); for (let k = 0; k < 20 && n > 2 && a.every((x, i) => x === i); k++) a = shuffle(from, r); return a; }, [n, seed, part]); }

function LogDrill({ p, value, locked, onChange }: Props<LogP>) {
  return <V accessibilityLabel="Log lines" c="card overflow-hidden font-mono text-sm">{p.lines.map((l, i) => {
    const on = value.includes(i); const key = p.answers.includes(i); const mark: MarkKind | null = !locked ? null : on && key ? "hit" : key ? "gap" : on ? "wrong" : null; const rule = i ? "border-t border-line" : "";
    const text = <><T accessible={false} c="w-5 text-right text-muted">{i + 1}</T><T c="flex-1">{l}</T></>;
    return locked ? <V key={i} c={`gap-1 px-3 py-2.5 ${rule} ${mark ? "" : "text-muted"}`}><V c="flex-row items-start gap-3">{text}</V>{mark && <V c="pl-8"><Mark k={mark} left /></V>}{!!p.why?.[i] && <T c="pl-8 font-sans text-muted">{p.why[i]}</T>}</V>
      : <Press still key={i} accessibilityState={{ selected: on }} onPress={() => onChange?.(on ? value.filter(x => x !== i) : [...value, i])} c={`min-h-12 flex-row items-start gap-3 px-3 py-3 ${rule} ${on ? "bg-tint text-ink" : ""}`}>{text}{on && <Icon name="mastered" c="size-5 text-primary" />}</Press>; })}</V>;
}

type Box = { x: number; y: number; w: number; h: number };
const boxOf = (s: Seat | null) => new Promise<Box | null>(done => s ? s.measureInWindow((x, y, w, h) => done({ x, y, w, h })) : done(null));
/** A part that can be tapped, or held for a moment and then dragged. The short hold keeps the page free to scroll. */
function Chip({ i, text, verb, onTap, held, onGrab, onDrop, at, keep }: { i: number; text: string; verb: "Add" | "Remove"; onTap: () => void; held: boolean; onGrab: (i: number) => void; onDrop: (i: number, x: number, y: number, ok: boolean) => void; at: { x: SharedValue<number>; y: SharedValue<number> }; keep: (i: number, s: Seat | null) => void }) {
  const { x, y } = at; const drag = usePanGesture({ activateAfterLongPress: 160, onActivate: e => { "worklet"; x.value = e.absoluteX; y.value = e.absoluteY; scheduleOnRN(onGrab, i); }, onUpdate: e => { "worklet"; x.value = e.absoluteX; y.value = e.absoluteY; }, onDeactivate: e => { "worklet"; scheduleOnRN(onDrop, i, e.absoluteX, e.absoluteY, !e.canceled); } });
  return <GestureDetector gesture={drag}><View ref={s => keep(i, s)} collapsable={false} style={{ maxWidth: "100%", opacity: held ? 0.4 : 1 }}><Press accessibilityLabel={`${verb} ${text}`} onPress={onTap} c={`token ${verb === "Remove" ? "on" : ""}`}><T style={{ flexShrink: 1 }}>{text}</T></Press></View></GestureDetector>;
}
/** Parts are tapped or dragged into place. The answer holds positions, so repeated parts work. */
function CommandDrill({ p, value, locked, onChange }: Props<CommandP>) {
  const order = useShuffled(p.tokens.length); const [held, setHeld] = useState<number | null>(null); const zone = useRef<Seat>(null); const area = useRef<Seat>(null); const chips = useRef(new Map<number, Seat>()); const x = useSharedValue(0), y = useSharedValue(0), ox = useSharedValue(0), oy = useSharedValue(0); const now = useRef(value); now.current = value; const holding = useRef(false); const dropped = useRef(0);
  const float = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - ox.value - 30 }, { translateY: y.value - oy.value - 68 }] }));
  if (locked) {
    const words = value.map(i => p.tokens[i as number]).join(" "); const ok = [p.answer, ...(p.alternatives ?? [])].some(a => a.join(" ") === words);
    const line = (text: string, k: MarkKind) => <V c="card gap-2 p-3 font-mono"><T>{text}</T><Mark k={k} left /></V>; return <V c="gap-2">{line(words, ok ? "hit" : "wrong")}{!ok && line(p.answer.join(" "), "hit")}</V>;
  }
  const set = (a: Answer) => onChange?.(a); const keep = (i: number, s: Seat | null) => { if (s) chips.current.set(i, s); else chips.current.delete(i); };
  const grab = (i: number) => { holding.current = true; void boxOf(area.current).then(b => { if (!b || !holding.current) return; ox.value = b.x; oy.value = b.y; setHeld(i); tick(); }); };
  const drop = (i: number, px: number, py: number, ok: boolean) => { if (!holding.current) return; holding.current = false; dropped.current = Date.now(); setHeld(null); if (!ok) return; void (async () => {
    const z = await boxOf(zone.current); if (!z) return; const v = now.current; const rest = v.filter(k => k !== i); if (px < z.x || px > z.x + z.w || py < z.y - 12 || py > z.y + z.h + 12) { if (rest.length !== v.length) set(rest); return; }
    const boxes = await Promise.all(rest.map(k => boxOf(chips.current.get(k as number) ?? null))); let at = boxes.findIndex(b => b && (py < b.y || (py <= b.y + b.h && px < b.x + b.w / 2))); if (at < 0) at = rest.length; tick(); set([...rest.slice(0, at), i, ...rest.slice(at)]);
  })(); };
  const chip = (i: number, verb: "Add" | "Remove", tap: () => void) => <Chip key={`${verb}${i}`} i={i} text={p.tokens[i]} verb={verb} onTap={() => { if (!holding.current && Date.now() - dropped.current > 80) tap(); }} held={held === i} onGrab={grab} onDrop={drop} at={{ x, y }} keep={keep} />;
  return <V ref={area} collapsable={false} c="gap-4 font-mono"><V ref={zone} collapsable={false} accessibilityLabel="Your answer" c={`card min-h-[72px] flex-row flex-wrap items-center gap-2 p-3 ${held !== null ? "on" : ""}`}>{value.map(i => chip(i as number, "Remove", () => set(value.filter(k => k !== i))))}{!value.length && <T c="font-sans text-muted">Parts go here, in order</T>}</V>
    <V accessibilityLabel="Available parts" c="flex-row flex-wrap gap-2">{order.filter(i => !value.includes(i)).map(i => chip(i, "Add", () => set([...value, i])))}</V>
    {held !== null && <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: 0, zIndex: 30 }, float]}><V c="token on"><T>{p.tokens[held]}</T></V></Animated.View>}</V>;
}

/** One list for single choice, multiple choice and situation mapping. After lock-in every option says why. */
function Options({ options, right, why, value, locked, multi, onChange }: { options: string[]; right: number[]; why?: string[]; value: Answer; locked: boolean; multi: boolean; onChange?: (a: Answer) => void }) {
  const order = useShuffled(options.length);
  return <V accessibilityRole={multi ? undefined : "radiogroup"} accessibilityLabel={multi ? "Options, pick every correct one" : "Options"} c="gap-2">{order.map(i => {
    const on = value.includes(i); const key = right.includes(i); const mark: MarkKind | null = !locked ? null : key && (on || !multi) ? "hit" : key ? "gap" : on ? "wrong" : null;
    return locked ? <V key={i} c="card gap-1 px-4 py-3"><V c={`flex-row items-center gap-3 ${mark ? "font-bold" : "text-muted"}`}><T c="flex-1">{options[i]}</T>{mark && <Mark k={mark} />}</V>{!!why?.[i] && <T c="text-sm text-muted">{why[i]}</T>}</V>
      : <Press key={i} accessibilityRole={multi ? "checkbox" : "radio"} accessibilityState={{ checked: on }} onPress={() => onChange?.(multi ? (on ? value.filter(x => x !== i) : [...value, i]) : [i])} c={`token min-h-14 w-full gap-3 rounded-xl px-4 py-3 ${on ? "on" : ""}`}><V c={`size-6 items-center justify-center border-2 ${multi ? "rounded" : "rounded-full"} ${on ? "border-primary bg-primary text-on-primary" : "border-edge"}`}>{on && <Icon name="mastered" c="size-4" />}</V><T c="flex-1">{options[i]}</T></Press>; })}</V>;
}

/** Tap a row, then its term. The next empty row is chosen for you, so a run of taps fills the board. */
function MatchDrill({ p, value, locked, onChange }: Props<MatchP>) {
  const n = p.pairs.length; const rows = useShuffled(n, "rows"); const terms = useShuffled(n, "terms"); const v = value.length === n ? value : Array(n).fill(-1); const [at, setAt] = useState<number | null>(null); const active = at ?? rows.find(i => v[i] === -1) ?? null;
  const give = (t: number) => { if (active === null) return; const next = v.map(x => (x === t ? -1 : x)); next[active] = t; setAt(null); onChange?.(next); };
  return <V c="gap-4"><V accessibilityLabel="Pairs" c="gap-2">{rows.map(i => { const got = v[i] as number; const right = got === i || p.pairs[got]?.[1] === p.pairs[i][1];
      const body = <><T>{p.pairs[i][0]}</T><V c="flex-row flex-wrap items-center gap-2">{got >= 0 ? <Reveal key={got} kind="settle" c="rounded bg-tint px-2 py-1 font-bold text-ink"><T>{p.pairs[got][1]}</T></Reveal> : <V c="rounded border border-dashed border-edge px-3 py-1 text-sm text-muted">{active === i && !locked ? "Pick below" : "Empty"}</V>}{locked && <Mark k={right ? "hit" : "wrong"} />}</V></>;
      return locked ? <V key={i} c="card gap-2 px-4 py-3">{body}{!right && <T c="text-sm font-bold text-ok">Answer: {p.pairs[i][1]}</T>}</V>
        : <Press key={i} accessibilityState={{ selected: active === i }} onPress={() => { setAt(i); if (got >= 0) onChange?.(v.map((x, k) => (k === i ? -1 : x))); }} c={`min-h-12 gap-2 rounded-lg border border-edge bg-surface px-4 py-3 ${active === i ? "on" : ""}`}>{body}</Press>; })}</V>
    {!locked && <V accessibilityLabel="Terms" c="flex-row flex-wrap gap-2">{terms.map(t => { const used = v.includes(t); return <View key={t} style={{ maxWidth: "100%", opacity: used ? 0 : 1 }} importantForAccessibility={used ? "no-hide-descendants" : "auto"} accessibilityElementsHidden={used}><Press disabled={used} onPress={() => give(t)} c="token font-bold"><T style={{ flexShrink: 1 }}>{p.pairs[t][1]}</T></Press></View>; })}</V>}</V>;
}
function TruthDrill({ claim, truth, value, locked, onChange }: { claim: string; truth: boolean; value: Answer; locked: boolean; onChange?: (a: Answer) => void }) {
  return <V c="gap-4"><V c="card border-l-4 border-l-cobalt p-5"><T c="text-xl">{claim}</T></V><Grid cols={2}>{([[0, "Myth", "close"], [1, "Reality", "mastered"]] as const).map(([v, label, icon]) => { const on = value[0] === v; const key = Number(truth) === v;
    return locked ? <V key={v} c={`card min-h-20 items-center justify-center gap-2 p-3 text-lg font-bold ${key || on ? "" : "text-muted"}`}><T>{label}</T>{key ? <Mark k="hit" /> : on ? <Mark k="wrong" /> : null}</V> : <Btn key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange?.([v])} c={`min-h-20 w-full text-lg ${on ? "on" : ""}`}><Icon name={icon} />{label}</Btn>; })}</Grid></V>;
}

const GAP = 8; type Lift = { from: SharedValue<number>; to: SharedValue<number>; dy: SharedValue<number>; boxes: SharedValue<{ y: number; h: number }[]> };
/** One step. While one is held, the others slide out of its way on the UI thread, and the order itself changes once, on release. */
function Step({ i, n, text, lift, swap }: { i: number; n: number; text: string; lift: Lift; swap: (from: number, to: number) => void }) {
  const { from, to, dy, boxes } = lift; const [held, setHeld] = useState(false); const grab = (v: boolean) => { setHeld(v); if (v) tick(); };
  const drag = usePanGesture({ minDistance: 4, onActivate: () => { "worklet"; from.value = i; to.value = i; dy.value = 0; scheduleOnRN(grab, true); }, onUpdate: e => { "worklet"; const b = boxes.value; if (!b[i]) return; dy.value = e.translationY; const mid = b[i].y + b[i].h / 2 + e.translationY; let t = i; for (let k = 0; k < b.length; k++) if (b[k]) { if (k > i && mid > b[k].y + b[k].h / 2) t = k; if (k < i && t === i && mid < b[k].y + b[k].h / 2) t = k; } to.value = t; },
    onDeactivate: () => { "worklet"; if (from.value !== i) return; const t = to.value; scheduleOnRN(grab, false); if (t === i) { dy.value = withTiming(0, { duration: 120 }); from.value = -1; } else scheduleOnRN(swap, i, t); } });
  const style = useAnimatedStyle(() => { const f = from.value, t = to.value; if (f < 0) return { transform: [{ translateY: 0 }], zIndex: 0 }; if (i === f) return { transform: [{ translateY: dy.value }], zIndex: 5 }; const step = (boxes.value[f]?.h ?? 0) + GAP; return { transform: [{ translateY: withTiming(i > f && i <= t ? -step : i < f && i >= t ? step : 0, { duration: 140 }) }], zIndex: 0 }; });
  const measure = (e: LayoutChangeEvent) => { const { y, height: h } = e.nativeEvent.layout; boxes.modify(b => { "worklet"; b[i] = { y, h }; return b; }); }; const arrow = (d: -1 | 1) => <Press accessibilityLabel={`Move ${d < 0 ? "up" : "down"}: ${text}`} disabled={d < 0 ? i === 0 : i === n - 1} onPress={() => swap(i, i + d)} c={`size-11 items-center justify-center rounded-lg ${(d < 0 ? i === 0 : i === n - 1) ? "opacity-30" : ""}`}><Icon name={d < 0 ? "up" : "down"} c="size-5" /></Press>;
  return <Animated.View onLayout={measure} style={style}><V c={`card flex-row items-center gap-2 py-1 pl-1 pr-2 ${held ? "on" : ""}`}><GestureDetector gesture={drag}><V accessible={false} collapsable={false} c="h-12 w-9 items-center justify-center text-muted"><Icon name="grip" /></V></GestureDetector><T c="w-5 text-center font-display text-xl font-bold">{i + 1}</T><T c="flex-1 py-2">{text}</T>{arrow(-1)}{arrow(1)}</V></Animated.View>;
}
/** Drag a step by its handle, or use the arrows. */
function SequenceDrill({ p, value, locked, onChange }: Props<SequenceP>) {
  const first = useShuffled(p.steps.length); const v = (value.length ? value : first) as number[]; const from = useSharedValue(-1), to = useSharedValue(-1), dy = useSharedValue(0), boxes = useSharedValue<{ y: number; h: number }[]>([]); const order = v.join();
  useLayoutEffect(() => { from.value = -1; dy.value = 0; }, [order, from, dy]);
  if (locked) return <V c="gap-2">{v.map((s, i) => <V key={s} c="card gap-1 px-4 py-3"><Row c="gap-3"><T c="w-6 text-center font-display text-xl font-bold">{i + 1}</T><T c="flex-1">{p.steps[s]}</T><Mark k={s === i ? "hit" : "wrong"} /></Row>{s !== i && <T c="pl-9 text-sm text-ok">Step {i + 1} is: {p.steps[i]}</T>}</V>)}</V>;
  const swap = (a: number, b: number) => { if (b < 0 || b >= v.length || a === b) return; const next = [...v]; const [x] = next.splice(a, 1); next.splice(b, 0, x); onChange?.(next); };
  return <View accessibilityLabel="Steps" style={{ gap: GAP }}>{v.map((s, i) => <Step key={s} i={i} n={v.length} text={p.steps[s]} lift={{ from, to, dy, boxes }} swap={swap} />)}</View>;
}

function FillDrill({ p, value, locked, ok, onChange }: Props<FillP> & { ok: boolean }) {
  const memory = useContext(DrillMemory); const [hint, setHint] = useState(!!memory.hint); const [a, b] = p.text.split("___"); const typed = String(value[0] ?? "");
  const blank: ReactNode = <T c={`font-bold underline ${locked ? (ok ? "text-ok" : "text-miss") : "text-primary"}`}>{typed ? ` ${typed} ` : "\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0"}</T>; const words = locked ? [] : blanks(p.accept[0], memory.seed, typed, hint); const exact = locked && ok ? wording(typed, p.accept) : null;
  const gaps: ReactNode = <T c="font-bold">{words.map((x, i) => <T key={i}>{i > 0 && " \u00a0 "}{x.map((c, k) => <T key={k} c={c.as === "typed" ? "text-primary" : c.as === "blank" ? "text-muted" : ""}>{k > 0 && "\u00a0"}{c.ch}</T>)}</T>)}</T>;
  return <V c="gap-4"><V c="card p-5 font-mono"><T c="leading-relaxed" accessibilityLabel={words.length ? `${a}${spoken(words)}${b}` : undefined}>{a}{words.length ? gaps : blank}{b}</T></V>
    {locked ? <V c="flex-row flex-wrap items-center gap-3"><Mark k={ok ? "hit" : "wrong"} />{!ok && <T>Answer: <T c="font-mono font-bold text-ok">{p.accept[0]}</T></T>}{!!exact && <T>Exact wording: <T c="font-mono font-bold text-ok">{exact}</T></T>}</V>
      : <V c="gap-2"><T c="font-bold">Your answer</T><Field accessibilityLabel="Your answer" c="font-mono" autoComplete="off" autoCapitalize="none" autoCorrect={false} spellCheck={false} maxLength={80} returnKeyType="done" value={typed} onChangeText={t => onChange?.(t ? [t] : [])} />
        {!!p.hint && (hint ? <Reveal><T c="text-muted">{p.hint}</T></Reveal> : <Link onPress={() => { setHint(true); memory.onHint?.(); }}>Give me a hint</Link>)}</V>}</V>;
}

export default function Drill({ s, ...rest }: { s: ScenarioRow } & Omit<Props<never>, "p">) {
  switch (s.kind) {
    case "log": return <LogDrill p={s.payload} {...rest} />;
    case "command": return <CommandDrill p={s.payload} {...rest} />;
    case "policy": return <Options options={s.payload.options} right={s.payload.answers ?? [s.payload.answer]} why={s.payload.why} multi={!!s.payload.answers} {...rest} />;
    case "map": return <V c="gap-4"><V c="card gap-1 border-l-4 border-l-cobalt p-5"><T c="text-sm font-bold text-muted">{s.payload.from === "situation" ? "Situation" : "Definition"}</T><T c="text-lg">{s.payload.clue}</T></V><Options options={s.payload.options} right={[s.payload.answer]} why={s.payload.why} multi={false} {...rest} /></V>;
    case "match": return <MatchDrill p={s.payload} {...rest} />;
    case "truth": return <TruthDrill claim={s.payload.claim} truth={s.payload.answer} {...rest} />;
    case "sequence": return <SequenceDrill p={s.payload} {...rest} />;
    case "fill": return <FillDrill p={s.payload} ok={isCorrect(s, rest.value)} {...rest} />;
  }
}
