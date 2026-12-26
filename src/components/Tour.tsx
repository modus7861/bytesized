import { Fragment, type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { STEPS, type Ctx } from "@bytesized/shared/copy/tour";
import { useAuth } from "@bytesized/shared/app/auth";
import { finishOnboarding, planParty } from "@bytesized/shared/app/onboarding";
import { activePath, calm, useAvatar } from "@bytesized/shared/app/prefs";
import { useSquad } from "@bytesized/shared/app/social";
import { play, voice } from "../lib/sound";
import { Light } from "../lib/light";
import { useStudy } from "@bytesized/shared/app/study";
import { afterTour, endTour, goTo, useShownPath, useTour } from "@bytesized/shared/app/tour";
import Character from "./Character";
import Icon from "./Icon";
import { Burst } from "./Status";

/** Says the line word by word. Every word is laid out from the start and only fades in, so the card never grows, no timer runs, and screen readers get it whole. */
const Typed = ({ text, all }: { text: string; all: boolean }) => <><p aria-hidden className={all ? "said" : "saying"}>{text.split(" ").map((w, i) => <Fragment key={i}><span style={{ animationDelay: `${100 + i * 40}ms` }}>{w}</span>{" "}</Fragment>)}</p><p id="tour-text" className="sr-only">{text}</p></>;
/** A corner of the ring: the dim outside the curve, a soft glow, and the line itself. */
const Corner = () => <span className="tour-corner"><svg aria-hidden width={16} height={16} viewBox="0 0 16 16"><path d="M0 0H16A16 16 0 0 0 0 16Z" className="tour-dim" /><path d="M16 0A16 16 0 0 0 0 16" className="tour-line" /></svg></span>;

const SIDES = [0, 1, 2, 3];
/** The guided tour: the page dims, a light moves to what is being described, and the learner's own character explains it. */
export default function Tour({ at }: { at: string }) {
  const { step } = useTour(); const { id, name } = useAuth(); const nav = useNavigate(); const look = useAvatar(); const st = useStudy(); const cert = useShownPath() ?? "CC"; const { status } = useSquad();
  const last = STEPS.length; const badge = step >= last; const s = badge ? null : STEPS[step]; const [closing, setClosing] = useState<string | null>(null); const [typed, setTyped] = useState(calm); const [sparks, setSparks] = useState(0);
  const card = useRef<HTMLDivElement>(null); const next = useRef<HTMLButtonElement>(null); const veil = useRef<HTMLDivElement>(null); const light = useRef<Light | null>(null); const page = useRef("");
  const ctx: Ctx = { name, levels: st.campaigns[cert].total, closed: status === "soon" };

  // The page behind is out of reach while the tour is up, for pointers, keyboards and screen readers alike.
  useEffect(() => { const root = document.getElementById("root")!; const had = document.activeElement as HTMLElement | null; root.inert = true; document.documentElement.classList.add("touring"); return () => { root.inert = false; document.documentElement.classList.remove("touring"); had?.isConnected && had.focus(); }; }, []);
  useLayoutEffect(() => { const v = veil.current!; const all = (c: string) => [...v.querySelectorAll<HTMLElement>(c)]; const l = light.current = new Light({ sheets: all(".tour-sheet"), corners: all(".tour-corner"), edges: all(".tour-edge"), ring: all(".tour-ring")[0], mid: all(".tour-sparks")[0], card: card.current! }, calm()); return () => { l.stop(); light.current = null; }; }, []);

  // Open the page a step talks about, then hand its target to the light. The light finds it, scrolls to it and stays on it.
  useLayoutEffect(() => {
    if (closing || !light.current) return; if (s && at !== s.to) { light.current.shut(); nav(s.to, { replace: true }); return; }
    const fresh = page.current !== at; page.current = at; light.current.show(s?.target ?? null, fresh, () => { if (s?.target) { play("beam"); setSparks(n => n + 1); } });
  }, [step, at, closing]); // eslint-disable-line react-hooks/exhaustive-deps
  // A new step speaks up.
  useEffect(() => { setTyped(calm()); if (badge) { finishOnboarding(id); play("milestone"); } else voice(look.kind); next.current?.focus({ preventScroll: true }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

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
    <div ref={veil} aria-hidden className="tour-veil-parts">{SIDES.map(i => <span key={i} className="tour-sheet tour-dim" />)}<div className="tour-ring">{SIDES.map(i => <Corner key={i} />)}{SIDES.map(i => <span key={i} className="tour-edge" />)}</div><span className="tour-sparks">{sparks > 0 && <Burst key={sparks} />}</span></div>
    <div ref={card} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" onClick={() => setTyped(true)} className="tour-card">
      {badge ? <div className="relative space-y-4 text-center"><span aria-hidden className="absolute left-1/2 top-16"><Burst /></span><span className="tour-badge motion-settle mx-auto grid size-28 place-items-center rounded-full"><Character look={look} mood="hyped" size={92} /></span>
          <div className="space-y-2"><p className="badge s-ok"><Icon name="mastered" className="size-4" />First badge</p><h2 id="tour-title" className="heading">Explorer</h2><p id="tour-text">You know your way around. {activePath() ? "Your path is waiting on Home." : "Now choose the certification you want to pass."}</p></div>
          <div className="grid gap-2"><button ref={next} className="btn btn-primary" onClick={() => go(1)}>{activePath() ? "Go to Home" : "Choose my certification"}</button><button className="btn" onClick={() => goTo(last - 1)}>Back</button></div></div>
        : <><div className="flex items-start gap-3"><Character key={step} look={look} mood={s!.mood} size={76} /><div className="min-w-0 flex-1"><h2 id="tour-title" className="heading">{s!.title}</h2><Typed key={step} text={s!.text(ctx)} all={typed} /></div></div>
          <div role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={last} aria-valuenow={step + 1} className="mt-4 flex gap-1">{STEPS.map((x, i) => <span key={x.title} className="h-1 flex-1 overflow-hidden rounded-full bg-line"><span className="progress bg-signal" style={{ transform: `scaleX(${i <= step ? 1 : 0})` }} /></span>)}</div>
          <div className="mt-3 flex items-center gap-2"><button className="link mr-auto text-sm" onClick={skip}>Skip tour</button><button className="btn btn-small" disabled={step === 0} onClick={() => go(-1)}>Back</button><button ref={next} className="btn btn-small btn-primary min-w-20" onClick={() => go(1)}>Next</button></div></>}
      {!badge && <p role="status" className="sr-only">Step {step + 1} of {last}. {s!.title} {s!.text(ctx)}</p>}</div></div>, document.body);
}
