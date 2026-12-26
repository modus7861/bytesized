import type { ReactElement } from "react";

/** The box around a drawn part. CSS turns a part around a point in its own box, and native layers need that point as a number. Curves are sampled, which is close enough for a pivot. */
export type Box = [x1: number, y1: number, x2: number, y2: number];
const join = (a: Box | null, b: Box | null): Box | null => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const SIZE: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
export function pathBounds(d: string): Box | null {
  let box: Box | null = null, x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0; const hit = (a: number, b: number) => { box = join(box, [a, b, a, b]); };
  for (const [, op, list] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (list.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number); const low = op.toLowerCase(); const rel = op === low; const per = SIZE[low]; let kind = low;
    for (let i = 0; i === 0 || i < n.length; i += per || 1) {
      const a = n.slice(i, i + per); const X = (v: number) => v + (rel ? x : 0), Y = (v: number) => v + (rel ? y : 0);
      if (kind === "z") { x = sx; y = sy; break; }
      const curve = (p: number[]) => { for (const t of [0.25, 0.5, 0.75, 1]) { const u = 1 - t; hit(p.length === 8 ? u ** 3 * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t ** 3 * p[6] : u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], p.length === 8 ? u ** 3 * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t ** 3 * p[7] : u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]); } };
      let nx = x, ny = y;
      if (kind === "h") nx = X(a[0]); else if (kind === "v") ny = Y(a[0]); else { nx = X(a[per - 2]); ny = Y(a[per - 1]); }
      hit(x, y);
      if (kind === "c") { curve([x, y, X(a[0]), Y(a[1]), X(a[2]), Y(a[3]), nx, ny]); cx = X(a[2]); cy = Y(a[3]); } else if (kind === "s") { curve([x, y, 2 * x - cx, 2 * y - cy, X(a[0]), Y(a[1]), nx, ny]); cx = X(a[0]); cy = Y(a[1]); }
      else if (kind === "q") { cx = X(a[0]); cy = Y(a[1]); curve([x, y, cx, cy, nx, ny]); } else if (kind === "t") { cx = 2 * x - cx; cy = 2 * y - cy; curve([x, y, cx, cy, nx, ny]); }
      else if (kind === "a") { const mx = (x + nx) / 2, my = (y + ny) / 2; const half = Math.hypot(nx - x, ny - y) / 2; const r = Math.max(a[0], half); const lift = (a[3] ? r + Math.sqrt(r * r - half * half) : r - Math.sqrt(r * r - half * half)) * (a[4] ? 1 : -1); hit(mx + ((ny - y) / (2 * half || 1)) * lift, my - ((nx - x) / (2 * half || 1)) * lift); cx = nx; cy = ny; }
      else { cx = nx; cy = ny; }
      x = nx; y = ny; hit(x, y); if (kind === "m") { sx = x; sy = y; kind = "l"; }
    }
  }
  return box;
}
type P = Record<string, any>;
/** Fragments, components and lists are looked through. A transform on a child is left out, as the art only uses one on a mouth. */
export function boundsOf(node: unknown): Box | null {
  if (Array.isArray(node)) return node.reduce<Box | null>((b, x) => join(b, boundsOf(x)), null); if (!node || typeof node !== "object") return null; const { type, props } = node as ReactElement<P>;
  if (typeof type === "function") return boundsOf((type as (p: P) => unknown)(props)); const n = (k: string) => Number(props[k] ?? 0);
  if (type === "path") return pathBounds(props.d); if (type === "circle") return [n("cx") - n("r"), n("cy") - n("r"), n("cx") + n("r"), n("cy") + n("r")]; if (type === "ellipse") return [n("cx") - n("rx"), n("cy") - n("ry"), n("cx") + n("rx"), n("cy") + n("ry")];
  if (type === "rect") return [n("x"), n("y"), n("x") + n("width"), n("y") + n("height")]; if (type === "text") return [n("x"), n("y") - n("fontSize") * 0.75, n("x") + n("fontSize") * 0.5, n("y")]; return boundsOf(props.children);
}
