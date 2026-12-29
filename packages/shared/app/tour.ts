import { useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import type { Cert } from "../types";
import { intent } from "./onboarding";
import { activePath, usePath } from "./prefs";

/** Where the guided tour is. It survives a reload in the same tab, and nothing in it is ever written to a path. */
export type TourState = { on: boolean; step: number };
const KEY = "bs:tour"; const OFF: TourState = { on: false, step: 0 };
const read = (): TourState => { try { const t = JSON.parse(platform.session.getItem(KEY) ?? "null"); return t && t.on === true && Number.isInteger(t.step) ? t : OFF; } catch { return OFF; } };
let state = read(); const subs = new Set<() => void>();
const put = (s: TourState) => { state = s; try { if (s.on) platform.session.setItem(KEY, JSON.stringify(s)); else platform.session.removeItem(KEY); } catch { /* storage blocked: kept for this visit */ } subs.forEach(f => f()); };
const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useTour = () => useSyncExternalStore(watch, () => state);
export const touring = () => state.on;
export const startTour = () => put({ on: true, step: 0 });
export const goTo = (step: number) => put({ on: true, step });
export const endTour = () => put(OFF);
/** Where to go once the welcome is over: study if there is a path, otherwise the choice that was made before signing up. */
export const afterTour = () => { const c = intent(); return activePath() ? "/home" : c ? `/paths?cert=${encodeURIComponent(c)}` : "/paths"; };
/** The path a page should show. Before one is chosen, the tour walks through a preview, so there is something to point at. */
export function useShownPath(): Cert | null { const path = usePath(); const { on } = useTour(); return path ?? (on ? intent() ?? "CC" : null); }
