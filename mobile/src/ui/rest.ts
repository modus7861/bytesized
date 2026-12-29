import { useFocusEffect } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { platform } from "~/platform";

/**
 * When decorative movement holds still: on a page that is not on top, while a list is scrolling, and while the app is in the background.
 * A phone with little power then spends all of it on the finger. Nothing here causes a render.
 */
class Switch { private fs = new Set<() => void>(); constructor(public on: boolean) {} set(on: boolean) { if (on !== this.on) { this.on = on; this.fs.forEach(f => f()); } } watch(f: () => void) { this.fs.add(f); return () => { this.fs.delete(f); }; } }
const scrolling = new Switch(false), opening = new Switch(true);
/** The launch animation is over, and what is on the page may start to move. */
export const opened = () => opening.set(false);
 export const Here = createContext(new Switch(true));
/** Made by every page, so that what is on it knows whether the page is on top. */
export function useHere() { const [here] = useState(() => new Switch(true)); useFocusEffect(useCallback(() => { here.set(true); return () => here.set(false); }, [here])); return here; }

/** Runs f when a list starts to scroll. */
export const onScrollStart = (f: () => void) => scrolling.watch(() => { if (scrolling.on) f(); });

let settle: ReturnType<typeof setTimeout> | undefined; const hold = (ms: number) => { clearTimeout(settle); settle = setTimeout(() => scrolling.set(false), ms); };
/** For every list that scrolls down a page. The long wait covers a fling whose end is never reported. */
export const scrollRest = { onScrollBeginDrag: () => { scrolling.set(true); hold(4000); }, onScrollEndDrag: () => hold(160), onMomentumScrollBegin: () => { scrolling.set(true); hold(4000); }, onMomentumScrollEnd: () => hold(60) };
/** Hears whether something that moves should be moving. */
export function useMoving(live: boolean, tell: (on: boolean) => void) {
  const here = useContext(Here); const last = useRef(tell); last.current = tell;
  useEffect(() => { let now: boolean | null = null; const look = () => { const on = live && here.on && !opening.on && !scrolling.on && platform.visible(); if (on !== now) { now = on; last.current(on); } }; look(); const offs = [here.watch(look), scrolling.watch(look), opening.watch(look), platform.onVisible(look), platform.onLeave(look)]; return () => { offs.forEach(f => f()); if (now) last.current(false); }; }, [live, here]);
}
/** True once the first picture is on screen, for the parts of a page that start below the fold. */
export function useLater() { const [on, set] = useState(false); useEffect(() => { let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => set(true)); }); return () => cancelAnimationFrame(id); }, []); return on; }
