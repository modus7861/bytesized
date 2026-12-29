import { between, gap, lit, place, scrollFor, sheets, type Box } from "@bytesized/shared/spot";

/**
 * Moves the tour's light, its ring and its card. One animation frame loop does everything: it reads the layout once, at the top of a frame,
 * and then writes transforms only. It sleeps when nothing moves. Nothing here goes through React, so a frame never waits for a render.
 */
export type Parts = { sheets: HTMLElement[]; corners: HTMLElement[]; edges: HTMLElement[]; ring: HTMLElement; mid: HTMLElement; card: HTMLElement };
type Glide<T> = { from: T; t0: number; ms: number } | null; type Point = { x: number; y: number };
const GLIDE = 420, NUDGE = 180, GIVE_UP = 4000, CORNER = 16;
const ease = (p: number) => 1 - (1 - p) ** 3;
/** The first marked element that is really on screen: phones and desktops each show their own copy of some. */
const find = (name: string) => { for (const e of document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return e; } return null; };

export class Light {
  private raf = 0; private timer: ReturnType<typeof setTimeout> | undefined; private settle: ReturnType<typeof setTimeout> | undefined; private stops: (() => void)[] = []; private dead = false;
  private vw = innerWidth; private vh = innerHeight; private size = { w: 0, h: 0 }; private stale = true; private y = 0; private still = 0;
  private want: string | null = null; private el: HTMLElement | null = null; private waiting = false; private brought = false; private fresh = true; private met: (() => void) | null = null;
  private box: Box = { x: innerWidth / 2, y: innerHeight / 2, w: 0, h: 0 }; private goal: Box = this.box; private glide: Glide<Box> = null; private at: Point | null = null; private to: Point = { x: 0, y: 0 }; private slide: Glide<Point> = null;
  private seen = new ResizeObserver(() => this.touch());

  constructor(private p: Parts, private calm: boolean) {
    const on = (t: EventTarget, name: string, f: () => void) => { t.addEventListener(name, f, { passive: true }); this.stops.push(() => t.removeEventListener(name, f)); };
    on(window, "scroll", () => this.touch()); on(window, "resize", () => { this.vw = innerWidth; this.vh = innerHeight; this.touch(); clearTimeout(this.settle); this.settle = setTimeout(() => { this.brought = false; this.touch(); }, 150); }); // scroll again once a rotation or a keyboard has settled
    const card = new ResizeObserver(([e]) => { const b = e.borderBoxSize[0]; this.size = { w: b.inlineSize, h: b.blockSize }; this.touch(); }); card.observe(p.card); const page = new MutationObserver(() => { if (this.want && (this.waiting || !this.el?.isConnected)) this.touch(); }); page.observe(document.getElementById("root")!, { childList: true, subtree: true });
    this.seen.observe(document.body); this.stops.push(() => card.disconnect(), () => page.disconnect(), () => this.seen.disconnect());
  }
  /** Shows a target, or only the card when there is none. `fresh` means the page has just opened, so it may scroll without a glide. `met` runs once, when the light sets off for it. */
  show(name: string | null, fresh: boolean, met: () => void) { this.cancel(); this.want = name; this.el = null; this.waiting = !!name; this.brought = false; this.fresh = fresh; this.met = met; this.timer = name ? setTimeout(() => { if (this.waiting) { this.waiting = false; this.want = null; this.close(); this.arrive(); } }, GIVE_UP) : undefined; if (!name) { this.close(); this.arrive(); } this.touch(); }
  /** Closes the light on the spot while the next page opens. */
  shut() { this.cancel(); this.want = null; this.el = null; this.waiting = true; this.close(); this.touch(); }
  stop() { this.dead = true; this.cancel(); clearTimeout(this.settle); cancelAnimationFrame(this.raf); this.stops.forEach(f => f()); }

  private cancel() { clearTimeout(this.timer); this.met = null; this.p.ring.getAnimations({ subtree: true }).forEach(a => { if (!("animationName" in a)) a.cancel(); }); }
  private arrive() { const f = this.met; this.met = null; f?.(); }
  private touch() { this.stale = true; this.wake(); }
  private wake() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(t => { this.raf = 0; this.frame(t); }); }
  private close() { this.aim({ x: this.goal.x + this.goal.w / 2, y: this.goal.y + this.goal.h / 2, w: 0, h: 0 }, GLIDE / 2); }
  private aim(b: Box, ms: number) { this.goal = b; this.glide = this.calm ? null : { from: this.box, t0: performance.now(), ms }; if (this.calm) this.box = b; }

  private frame(now: number) {
    // ---- read ----
    let scroll: number | null = null; let y = this.y;
    if (this.stale) {
      this.stale = false; y = window.scrollY; if (this.want && !this.el?.isConnected) { this.el = find(this.want); if (this.el) this.seen.observe(this.el); }
      if (this.el) {
        const r = this.el.getBoundingClientRect(); const t: Box = { x: r.x, y: r.y, w: r.width, h: r.height };
        if (!this.brought && this.size.h) { this.brought = true; scroll = scrollFor(t, this.vh, this.size.h); }
        const b = lit(t, this.vw, this.vh, this.size); const first = this.waiting; if (first) { this.waiting = false; clearTimeout(this.timer); }
        if (first) { this.aim(b, GLIDE); this.arrive(); } else if (this.glide) this.goal = b; else if (gap(b, this.goal) > 1) { if (y !== this.y) { this.goal = this.box = b; } else this.aim(b, NUDGE); } // while the page scrolls the light stays glued to its target
      }
    }
    this.still = y === this.y && scroll === null ? this.still + 1 : 0; this.y = y;
    // ---- move ----
    if (this.glide) { const k = Math.min(1, Math.max(0, now - this.glide.t0) / this.glide.ms); this.box = between(this.glide.from, this.goal, ease(k)); if (k === 1) this.glide = null; }
    if (this.size.h && (!this.at || (!this.waiting && this.still > 2))) { const to = place(this.want && this.el ? this.goal : null, this.vw, this.vh, this.size); if (!this.at || this.calm) { this.at = this.to = to; this.slide = null; } else if (to.x !== this.to.x || to.y !== this.to.y) { this.slide = { from: this.at, t0: now, ms: GLIDE }; this.to = to; } }
    if (this.slide && this.at) { const k = Math.min(1, Math.max(0, now - this.slide.t0) / this.slide.ms), e = ease(k); this.at = { x: this.slide.from.x + (this.to.x - this.slide.from.x) * e, y: this.slide.from.y + (this.to.y - this.slide.from.y) * e }; if (k === 1) this.slide = null; }
    // ---- write ----
    this.draw(); if (scroll !== null) window.scrollBy({ top: scroll, behavior: this.fresh || this.calm ? "instant" : "smooth" });
    if (this.glide || this.slide || this.still <= 2 || scroll !== null) { if (this.still <= 2) this.stale = true; this.wake(); }
  }
  private draw() {
    const { sheets: sh, corners, edges, ring, mid, card } = this.p; const [top, left, right, low] = sheets(this.box, this.vw, this.vh); const set = (e: HTMLElement, t: string) => { e.style.transform = t; };
    [top, left, right, low].forEach((b, i) => set(sh[i], `translate(${b.x}px, ${b.y}px) scale(${b.w / 100}, ${b.h / 100})`));
    const x = left.w, X = right.x, y = top.h, Y = low.y, w = X - x, h = Y - y; const k = Math.min(1, w / (2 * CORNER), h / (2 * CORNER)); ring.style.opacity = String(k);
    ([[x, y, 1, 1], [X, y, -1, 1], [X, Y, -1, -1], [x, Y, 1, -1]] as const).forEach(([a, b, c, d], i) => set(corners[i], `translate(${a}px, ${b}px) scale(${c * k}, ${d * k})`)); const r = CORNER * k;
    set(edges[0], `translate(${x + r}px, ${y}px) scale(${Math.max(0, w - 2 * r) / 100}, 1)`); set(edges[1], `translate(${x + r}px, ${Y}px) scale(${Math.max(0, w - 2 * r) / 100}, -1)`);
    set(edges[2], `translate(${x}px, ${Y - r}px) rotate(-90deg) scale(${Math.max(0, h - 2 * r) / 100}, 1)`); set(edges[3], `translate(${X}px, ${y + r}px) rotate(90deg) scale(${Math.max(0, h - 2 * r) / 100}, 1)`);
    set(mid, `translate(${x + w / 2}px, ${y + h / 2}px)`); if (this.at) { set(card, `translate(${Math.round(this.at.x)}px, ${Math.round(this.at.y)}px)`); card.style.opacity = "1"; }
  }
}
