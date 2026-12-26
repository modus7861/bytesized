import { type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { STEPS, type Ctx } from "../data/tour";
import { useAuth } from "../lib/auth";
import { finishOnboarding, planParty } from "../lib/onboarding";
import { activePath, calm, useAvatar } from "../lib/prefs";
import { useSquad } from "../lib/social";
import { play, voice } from "../lib/sound";
import { cutout, lit, place, type Box } from "../lib/spot";
import { useStudy } from "../lib/study";
import { afterTour, endTour, goTo, useShownPath, useTour } from "../lib/tour";
import Character from "./Character";
import Icon from "./Icon";
import { Burst } from "./Status";

const EASE = "cubic-bezier(.2, .7, .3, 1)";
/** The first marked element that is really on screen: phones and desktops each show their own copy of some. */
const find = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) ?? null;
const boxOf = (e: HTMLElement): Box => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const same = (a: Box | null, b: Box | null) => a === b || (!!a && !!b && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 2);

/** Types the line out. The rest of it is already laid out but unseen, so the card never grows, and screen readers get it whole. */
function Typed({ text, all, onDone }: { text: string; all: boolean; onDone: () => void }) {
  const [n, setN] = useState(all ? text.length : 0); const done = useRef(onDone); done.current = onDone;
  useEffect(() => { if (all) { setN(text.length); return; } const t0 = performance.now(); const t = setInterval(() => { const k = Math.min(text.length, Math.floor((performance.now() - t0) / 16)); setN(k); if (k === text.length) { clearInterval(t); done.current(); } }, 32); return () => clearInterval(t); }, [text, all]);
  return <><p aria-hidden>{text.slice(0, n)}<span className="opacity-0">{text.slice(n)}</span></p><p id="tour-text" className="sr-only">{text}</p></>;
}

/** The guided tour: the page dims, a light moves to what is being described, and the learner's own character explains it. */
export default function Tour({ at }: { at: string }) {
  const { step } = useTour(); const { id, name } = useAuth(); const nav = useNavigate(); const look = useAvatar(); const st = useStudy(); const cert = useShownPath() ?? "CC"; const { status } = useSquad();
  const last = STEPS.length; const badge = step >= last; const s = badge ? null : STEPS[step]; const [closing, setClosing] = useState<string | null>(null);
  const [vp, setVp] = useState(() => ({ w: innerWidth, h: innerHeight })); const [target, setTarget] = useState<Box | null>(null); const [ready, setReady] = useState(false); const [size, setSize] = useState({ w: Math.min(innerWidth - 24, 400), h: 240 }); const [typed, setTyped] = useState(calm);
  const card = useRef<HTMLDivElement>(null); const next = useRef<HTMLButtonElement>(null); const ring = useRef<HTMLSpanElement>(null); const beam = useRef<HTMLSpanElement>(null); const from = useRef<Box | null>(null); const [sparks, setSparks] = useState(0);
  const ctx: Ctx = { name, levels: st.campaigns[cert].total, closed: status === "soon" }; const hole = target && ready ? lit(target, vp.w, vp.h, size) : null; const pos = place(hole, vp.w, vp.h, size);

  // The page behind is out of reach while the tour is up, for pointers, keyboards and screen readers alike.
  useEffect(() => { const root = document.getElementById("root")!; const had = document.activeElement as HTMLElement | null; root.inert = true; document.documentElement.classList.add("touring"); return () => { root.inert = false; document.documentElement.classList.remove("touring"); had?.isConnected && had.focus(); }; }, []);
  useEffect(() => { const f = () => setVp({ w: innerWidth, h: innerHeight }); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  useLayoutEffect(() => { const e = card.current; if (!e) return; const f = () => setSize(z => { const w = e.offsetWidth, h = e.offsetHeight; return z.w === w && z.h === h ? z : { w, h }; }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect(); }, [closing]);

  // Open the page a step talks about, wait for its target, bring it into view, then keep the light on it.
  useEffect(() => {
    if (closing) return; if (!s) { setTarget(null); setReady(true); return; } if (at !== s.to) { setReady(false); nav(s.to, { replace: true }); return; }
    if (!s.target) { setTarget(null); setReady(true); return; }
    setReady(false); const t0 = Date.now(); let on = false; let el: HTMLElement | null = null; const name = s.target;
    const bring = (e: HTMLElement) => { const r = e.getBoundingClientRect(); const free = innerHeight - (card.current?.offsetHeight ?? 240); scrollTo({ top: scrollY + r.top - (r.height > free - 120 || innerHeight < 700 ? 72 : Math.max(72, (free - r.height) / 2)), behavior: "instant" }); };
    const look = () => { if (!el?.isConnected) { el = find(name); if (el) bring(el); } if (el) { const b = boxOf(el); if (!on && (b.y + 40 > innerHeight || b.y + b.h < 40)) bring(el); const now = boxOf(el); setTarget(o => same(o, now) ? o : now); if (!on) { on = true; setReady(true); } } else if (!on && Date.now() - t0 > 4000) { on = true; setTarget(null); setReady(true); } };
    look(); const t = setInterval(look, 120); addEventListener("scroll", look, { passive: true }); return () => { clearInterval(t); removeEventListener("scroll", look); };
  }, [step, at, closing]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new step speaks up. Then the light glides over, with a beam between the old place and the new one.
  useEffect(() => { setTyped(calm()); if (badge) { finishOnboarding(id); play("milestone"); } else voice(look.kind); const t = setTimeout(() => next.current?.focus(), 30); return () => clearTimeout(t); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = hole ? `${step}` : "";
  useLayoutEffect(() => {
    if (!ready) return; const a = from.current; from.current = hole; if (!hole) return; play("beam"); setSparks(n => n + 1); if (calm() || !a || !ring.current?.animate) return;
    ring.current.animate([{ transform: `translate(${a.x - hole.x}px, ${a.y - hole.y}px) scale(${a.w / hole.w}, ${a.h / hole.h})` }, { transform: "none" }], { duration: 420, easing: EASE });
    const [x, y, X, Y] = [a.x + a.w / 2, a.y + a.h / 2, hole.x + hole.w / 2, hole.y + hole.h / 2]; const e = beam.current; const far = Math.hypot(X - x, Y - y); if (!e || far < 40) return; const turn = `translate(${x}px, ${y}px) rotate(${Math.atan2(Y - y, X - x)}rad)`; e.style.width = `${far}px`;
    e.animate([{ transform: `${turn} scaleX(0)`, opacity: 1 }, { transform: `${turn} scaleX(1)`, opacity: 1, offset: 0.7 }, { transform: `${turn} scaleX(1)`, opacity: 0 }], { duration: 560, easing: EASE });
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Leaves for the next page first and lifts the curtain once it is there, so no page shows a preview without the tour. */
  const leave = useCallback((to: string, party: boolean) => { finishOnboarding(id); if (party && activePath()) planParty(); setClosing(to.split("?")[0]); nav(to, { replace: true }); }, [id, nav]);
  useEffect(() => { if (closing && at === closing) endTour(); }, [closing, at]);
  const skip = () => { play("page"); leave(afterTour(), false); }; const go = (d: 1 | -1) => { if (badge) { if (d > 0) { play("spark"); leave(afterTour(), true); } return; } if (step + d < 0) return; play("tap"); goTo(step + d); };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); skip(); } else if (e.key === "ArrowRight") { e.preventDefault(); if (!badge) go(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } else if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key)) e.preventDefault();
    else if (e.key === "Tab") { const all = [...card.current!.querySelectorAll<HTMLElement>("button:not(:disabled)")]; const i = all.indexOf(document.activeElement as HTMLElement); e.preventDefault(); all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus(); }
  };
  const stop = useRef<HTMLDivElement>(null);
  useEffect(() => { const e = stop.current; if (!e) return; const f = (ev: Event) => { const c = card.current; if (!(c?.contains(ev.target as Node) && c.scrollHeight > c.clientHeight)) ev.preventDefault(); }; e.addEventListener("wheel", f, { passive: false }); e.addEventListener("touchmove", f, { passive: false }); return () => { e.removeEventListener("wheel", f); e.removeEventListener("touchmove", f); }; }, []);

  return createPortal(<div ref={stop} className={`tour ${closing ? "tour-out" : ""}`} onKeyDown={keys}>
    <div className="tour-scrim" style={{ clipPath: `path(evenodd, "${cutout(hole ?? (ready || !from.current ? null : { x: from.current.x + from.current.w / 2, y: from.current.y + from.current.h / 2, w: 0, h: 0 }), vp.w, vp.h)}")` }} />
    {hole && <span ref={ring} aria-hidden className="tour-ring" style={{ left: hole.x, top: hole.y, width: hole.w, height: hole.h }}>{sparks > 0 && <span key={sparks} className="tour-sparks"><Burst /></span>}</span>}<span ref={beam} aria-hidden className="tour-beam" />
    <div ref={card} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" onClick={() => setTyped(true)} className="tour-card" style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      {badge ? <div className="relative space-y-4 text-center"><span aria-hidden className="absolute left-1/2 top-16"><Burst /></span><span className="tour-badge motion-settle mx-auto grid size-28 place-items-center rounded-full"><Character look={look} mood="hyped" size={92} /></span>
          <div className="space-y-2"><p className="badge s-ok"><Icon name="mastered" className="size-4" />First badge</p><h2 id="tour-title" className="heading">Explorer</h2><p id="tour-text">You know your way around. {activePath() ? "Your path is waiting on Home." : "Now choose the certification you want to pass."}</p></div>
          <div className="grid gap-2"><button ref={next} className="btn btn-primary" onClick={() => go(1)}>{activePath() ? "Go to Home" : "Choose my certification"}</button><button className="btn" onClick={() => goTo(last - 1)}>Back</button></div></div>
        : <><div className="flex items-start gap-3"><Character key={step} look={look} mood={s!.mood} size={76} /><div className="min-w-0 flex-1"><h2 id="tour-title" className="heading">{s!.title}</h2><Typed key={step} text={s!.text(ctx)} all={typed} onDone={() => setTyped(true)} /></div></div>
          <div role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={last} aria-valuenow={step + 1} className="mt-4 flex gap-1">{STEPS.map((x, i) => <span key={x.title} className="h-1 flex-1 overflow-hidden rounded-full bg-line"><span className="progress bg-signal" style={{ transform: `scaleX(${i <= step ? 1 : 0})` }} /></span>)}</div>
          <div className="mt-3 flex items-center gap-2"><button className="link mr-auto text-sm" onClick={skip}>Skip tour</button><button className="btn btn-small" disabled={step === 0} onClick={() => go(-1)}>Back</button><button ref={next} className="btn btn-small btn-primary min-w-20" onClick={() => go(1)}>Next</button></div></>}
      {!badge && <p role="status" className="sr-only">Step {step + 1} of {last}. {s!.title} {s!.text(ctx)}</p>}</div></div>, document.body);
}
