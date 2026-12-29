/**
 * Waits until the phone has caught up: three frames in a row that came on time. `most` is the longest it waits, in milliseconds.
 * Frames come from the screen's own clock, so one that is late means that a page is still being built.
 */
export function settle(most: number, frame: (f: () => void) => unknown = requestAnimationFrame, clock: () => number = () => performance.now()): Promise<void> {
  return new Promise(done => { const from = clock(); let last = from, calm = 0, over = false; const end = () => { if (!over) { over = true; clearTimeout(cap); done(); } }; const cap = setTimeout(end, most);
    const look = () => { if (over) return; const now = clock(); calm = now - last < 34 ? calm + 1 : 0; last = now; if (calm >= 3) end(); else frame(look); }; frame(() => { last = clock(); frame(look); }); });
}
