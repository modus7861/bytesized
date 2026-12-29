import type { ProfilerOnRenderCallback } from "react";

/** Timings for whoever is working on the app. Silent in a store build, unless it was built with EXPO_PUBLIC_TRACE=1. Only names and milliseconds are written, never what a learner did. */
export const TRACING = __DEV__ || process.env.EXPO_PUBLIC_TRACE === "1";
const born = Date.now(); const say = (text: string) => console.log(`[time] ${text}`);
/** A moment since the app's code started. */
export const mark = (name: string) => { if (TRACING) say(`${name} at ${Date.now() - born} ms`); };
/** How long something took. */
export async function timed<T>(name: string, run: () => Promise<T>): Promise<T> { if (!TRACING) return run(); const at = performance.now(); try { return await run(); } finally { say(`${name} took ${Math.round(performance.now() - at)} ms`); } }
/** For a Profiler around a page: only renders long enough to drop a frame are worth a line. */
export const slow: ProfilerOnRenderCallback = (id, phase, ms) => { if (TRACING && ms > 12) say(`${id} ${phase} ${Math.round(ms)} ms`); };
/** Notices when the app's own thread is held up. Returns how to stop. */
export function watchStalls() { if (!TRACING) return () => {}; let at = performance.now(); const t = setInterval(() => { const now = performance.now(), late = now - at - 100; at = now; if (late > 50) say(`held up for ${Math.round(late)} ms`); }, 100); return () => clearInterval(t); }
