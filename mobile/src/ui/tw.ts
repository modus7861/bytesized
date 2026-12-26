import { DARK, LIGHT, type Token } from "@bytesized/shared/copy/tokens";

/**
 * Reads the class names the web app is written in and answers with native styles, from the same tokens. It knows only what this app uses,
 * and tests/ui.test.ts fails on a name it does not know. Text settings are kept apart, because on a phone they do not reach nested text by themselves.
 */
export type Look = { box: Record<string, unknown>; text: Record<string, unknown> };
export type Env = { light: boolean; wide: boolean };

/** The component classes of src/index.css. */
const GROUPS: Record<string, string> = {
  title: "font-display font-bold text-4xl leading-none tracking-tight md:text-5xl", heading: "font-display font-semibold text-2xl leading-tight", display: "font-display font-bold text-5xl leading-none tracking-tight md:text-7xl",
  card: "bg-surface border border-line rounded-xl", btn: "flex-row min-h-12 items-center justify-center gap-2 rounded-lg border border-edge bg-surface px-5 font-bold text-ink text-center", "btn-primary": "border-primary bg-primary text-on-primary", "btn-danger": "border-coral text-miss", "btn-small": "min-h-11 px-3 text-sm", "btn-off": "border-line bg-canvas text-muted",
  action: "w-full md:w-auto md:min-w-48 md:self-start", link: "min-h-11 min-w-11 flex-row items-center gap-1 font-bold text-primary underline", field: "min-h-12 w-full rounded-lg border border-edge bg-surface px-3 py-2 text-ink",
  on: "border-primary bg-tint text-ink", token: "flex-row min-h-12 items-center rounded-lg border border-edge bg-surface px-3", badge: "flex-row items-center gap-1 rounded-md px-2.5 py-1 text-sm font-bold leading-none self-start", tag: "rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs self-start",
  "s-ok": "bg-ok-bg text-ok", "s-due": "bg-due-bg text-due", "s-miss": "bg-miss-bg text-miss", "s-info": "bg-info-bg text-info", "s-learn": "bg-tint text-primary", notice: "flex-row items-start gap-2 rounded-lg p-3", skeleton: "rounded-lg bg-raised", bubble: "rounded-xl border border-line bg-raised px-4 py-3 text-ink",
};
const STEP = 4; const FRACTIONS: Record<string, string> = { full: "100%", "1/2": "50%", "1/3": "33.333%", "2/3": "66.667%", "1/4": "25%", "3/4": "75%" };
const SIZES: Record<string, [number, number]> = { xs: [12, 16], sm: [14, 20], base: [16, 24], lg: [18, 28], xl: [20, 28], "2xl": [24, 32], "3xl": [30, 36], "4xl": [36, 40], "5xl": [48, 48], "6xl": [60, 60], "7xl": [72, 72] };
const RADIUS: Record<string, number> = { "": 4, sm: 2, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24, full: 999, none: 0 }; const LEADING: Record<string, number> = { none: 1.05, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625 };
const FLAT: Record<string, Partial<Look>> = Object.fromEntries(Object.entries({
  flex: {}, "flex-row": { flexDirection: "row" }, "flex-col": { flexDirection: "column" }, "flex-wrap": { flexWrap: "wrap" }, "flex-1": { flexGrow: 1, flexShrink: 1, flexBasis: 0 }, grow: { flexGrow: 1 }, shrink: { flexShrink: 1 }, "shrink-0": { flexShrink: 0 },
  "items-start": { alignItems: "flex-start" }, "items-center": { alignItems: "center" }, "items-end": { alignItems: "flex-end" }, "items-baseline": { alignItems: "baseline" }, "items-stretch": { alignItems: "stretch" }, "justify-start": { justifyContent: "flex-start" }, "justify-center": { justifyContent: "center" }, "justify-between": { justifyContent: "space-between" }, "justify-end": { justifyContent: "flex-end" },
  "self-start": { alignSelf: "flex-start" }, "self-center": { alignSelf: "center" }, "self-end": { alignSelf: "flex-end" }, "self-stretch": { alignSelf: "stretch" }, relative: { position: "relative" }, absolute: { position: "absolute" }, "overflow-hidden": { overflow: "hidden" }, "border-dashed": { borderStyle: "dashed" }, "border-0": { borderWidth: 0 },
}).map(([k, box]) => [k, { box }]));
const WORDS: Record<string, Record<string, unknown>> = { "font-sans": { family: "sans" }, "font-display": { family: "display" }, "font-mono": { family: "mono" }, "font-bold": { weight: 700 }, "font-semibold": { weight: 600 }, "font-normal": { weight: 400 }, underline: { textDecorationLine: "underline" }, "no-underline": { textDecorationLine: "none" }, "line-through": { textDecorationLine: "line-through" }, "text-left": { textAlign: "left" }, "text-center": { textAlign: "center" }, "text-right": { textAlign: "right" }, "tracking-tight": { letterSpacing: -0.4 }, "tabular-nums": { fontVariant: ["tabular-nums"] }, italic: { fontStyle: "italic" }, uppercase: { textTransform: "uppercase" } };
const SIDES: Record<string, string[]> = { "": [""], x: ["Left", "Right"], y: ["Top", "Bottom"], t: ["Top"], b: ["Bottom"], l: ["Left"], r: ["Right"] };
const hex = (c: string, a: number) => (a >= 1 ? c : c + Math.round(a * 255).toString(16).padStart(2, "0"));
export class UnknownClass extends Error {}

function one(name: string, env: Env): Partial<Look> {
  if (FLAT[name]) return FLAT[name]; if (WORDS[name]) return { text: WORDS[name] };
  const color = (v: string) => { const [k, a] = v.split("/"); if (k === "transparent") return "transparent"; const all: Record<string, string> = { ...(env.light ? LIGHT : DARK), white: "#FFFFFF" }; return all[k as Token] ? hex(all[k], a ? Number(a) / 100 : 1) : undefined; };
  const minus = name.startsWith("-"); const [, key, rest = ""] = /^-?([a-z]+(?:-[xytblr](?=-|$)|(?<=^(?:min|max))-[wh])?)-?(.*)$/.exec(name) ?? [, "", ""];
  const size = (v: string): number | string | undefined => { const n = FRACTIONS[v] ?? (v === "auto" ? "auto" : v === "px" ? 1 : /^\[\d+(\.\d+)?px\]$/.test(v) ? parseFloat(v.slice(1)) : /^\d+(\.\d+)?$/.test(v) ? Number(v) * STEP : undefined); return minus && typeof n === "number" ? -n : n; };
  const [base, side = ""] = key.split("-"); const box = (b: Record<string, unknown>) => ({ box: b }); const n = size(rest);
  if ((base === "p" || base === "m") && n !== undefined) return box(Object.fromEntries(SIDES[side].map(s => [`${base === "p" ? "padding" : "margin"}${s}`, n])));
  const short = /^([pm])([xytblr])$/.exec(base); if (short && n !== undefined) return box(Object.fromEntries(SIDES[short[2]].map(s => [`${short[1] === "p" ? "padding" : "margin"}${s}`, n])));
  if (base === "gap" && n !== undefined) return box(side === "x" ? { columnGap: n } : side === "y" ? { rowGap: n } : { gap: n });
  const dims: Record<string, string[]> = { w: ["width"], h: ["height"], size: ["width", "height"], "min-w": ["minWidth"], "min-h": ["minHeight"], "max-w": ["maxWidth"], "max-h": ["maxHeight"], top: ["top"], bottom: ["bottom"], left: ["left"], right: ["right"], inset: ["top", "bottom", "left", "right"], "inset-x": ["left", "right"], "inset-y": ["top", "bottom"] };
  if (dims[key] && n !== undefined) return box(Object.fromEntries(dims[key].map(d => [d, n])));
  if (key === "z") return box({ zIndex: Number(rest) }); if (key === "opacity") return box({ opacity: Number(rest) / 100 });
  if (key === "rounded") { const m = /^(?:(t|b)-?)?(.*)$/.exec(rest)!; if (RADIUS[rest] !== undefined) return box({ borderRadius: RADIUS[rest] }); if (m[1] && RADIUS[m[2]] !== undefined) return box(m[1] === "t" ? { borderTopLeftRadius: RADIUS[m[2]], borderTopRightRadius: RADIUS[m[2]] } : { borderBottomLeftRadius: RADIUS[m[2]], borderBottomRightRadius: RADIUS[m[2]] }); }
  if (base === "border") { const sides = SIDES[side]; if (/^\d*$/.test(rest)) return box(Object.fromEntries(sides.map(s => [`border${s}Width`, rest === "" ? 1 : Number(rest)]))); const c = color(rest); if (c) return box(Object.fromEntries(sides.map(s => [`border${s}Color`, c]))); }
  if (key === "bg") { const c = color(rest); if (c) return box({ backgroundColor: c }); }
  if (name.startsWith("text-")) { const v = name.slice(5); if (SIZES[v]) return { text: { fontSize: SIZES[v][0], lineHeight: SIZES[v][1] } }; const c = color(v); if (c) return { text: { color: c } }; }
  if (key === "leading") return { text: LEADING[rest] ? { leading: LEADING[rest] } : { lineHeight: Number(rest) * STEP } };
  throw new UnknownClass(name);
}
const known = new Map<string, Look>();
export function tw(names: string, env: Env): Look {
  const id = `${env.light ? 1 : 0}${env.wide ? 1 : 0}${names}`; const had = known.get(id); if (had) return had;
  const out: Look = { box: {}, text: {} };
  const add = (list: string, wide: boolean) => { for (const raw of list.split(/\s+/)) { if (!raw) continue; const md = raw.startsWith("md:"); if (md !== wide) continue; const name = md ? raw.slice(3) : raw; if (GROUPS[name]) { add(GROUPS[name], false); if (env.wide) add(GROUPS[name], true); continue; } const x = one(name, env); Object.assign(out.box, x.box); if (x.text) { if (x.text.fontSize) delete out.text.leading; Object.assign(out.text, x.text); } } };
  add(names, false); if (env.wide) add(names, true); known.set(id, out); return out;
}
/** The file for a family and weight. Each weight is its own font on a phone. */
export const fontFor = (family = "sans", weight = 400) => family === "display" ? (weight >= 700 ? "Condensed-700" : "Condensed-600") : family === "mono" ? "Mono-400" : weight >= 600 ? "Sans-700" : "Sans-400";
/** Turns the collected text settings into one native style. */
export function textStyle(t: Record<string, unknown>) { const { family, weight, leading, ...rest } = t as { family?: string; weight?: number; leading?: number; fontSize?: number }; const size = rest.fontSize as number | undefined; return { ...rest, ...(leading && size ? { lineHeight: Math.round(size * leading) } : {}), fontFamily: fontFor(family, weight) }; }
