import type { Store } from "@bytesized/shared/app/platform";

/**
 * A session is longer than a keychain entry should be, so it is stored in pieces. The new pieces are written next to the old ones and the entry that points at them
 * comes last, so an app closed halfway still opens with the session it had.
 */
export type Safe = { get(k: string): Promise<string | null>; set(k: string, v: string): Promise<void>; del(k: string): Promise<void> };
const SIZE = 1800; const HEAD = /^([ab])\.(\d+)$/;
/** Letters outside plain English take several bytes each. Both values kept here are JSON, where an escape means the same thing. */
const plainText = (v: string) => v.replace(/[\u0080-\uffff]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
export function vaultOver(safe: Safe, old: Pick<Store, "getItem" | "setItem" | "removeItem">) {
  const name = (k: string) => k.replace(/[^\w.-]/g, "_"); let line: Promise<unknown> = Promise.resolve(); const held = new Map<string, string | null>(); // held: the last word on each entry, for a phone whose keystore refuses
  const turn = <T,>(f: () => Promise<T>): Promise<T> => { const mine = line.then(f, f); line = mine.catch(() => {}); return mine; };
  const head = async (k: string) => HEAD.exec((await safe.get(name(k))) ?? ""); const clear = async (k: string, h: RegExpExecArray | null) => { if (h) for (let i = 0; i < +h[2]; i++) await safe.del(`${name(k)}.${h[1]}${i}`); };
  const write = async (k: string, value: string) => { const v = plainText(value); const was = await head(k); const gen = was?.[1] === "a" ? "b" : "a"; const n = Math.ceil(v.length / SIZE); for (let i = 0; i < n; i++) await safe.set(`${name(k)}.${gen}${i}`, v.slice(i * SIZE, (i + 1) * SIZE)); await safe.set(name(k), `${gen}.${n}`); await clear(k, was); };
  const read = async (k: string) => { const h = await head(k); if (!h) return null; const parts = await Promise.all(Array.from({ length: +h[2] }, (_, i) => safe.get(`${name(k)}.${h[1]}${i}`))); return parts.some(p => p === null) ? null : parts.join(""); };
  return {
    getItem: (k: string) => turn(async () => {
      if (held.has(k)) return held.get(k)!; let v: string | null = null; try { v = await read(k); } catch { /* the keystore lost its key: signing in again makes a new one */ }
      if (v === null) { const before = old.getItem(k); if (before !== null) { v = before; try { await write(k, before); old.removeItem(k); } catch { /* moved on another day */ } } } // a sign-in from before the vault moves over once
      held.set(k, v); return v;
    }),
    setItem: (k: string, v: string) => turn(async () => { held.set(k, v); old.removeItem(k); try { await write(k, v); } catch { /* kept until the app closes */ } }),
    removeItem: (k: string) => turn(async () => { held.set(k, null); old.removeItem(k); try { const h = await head(k); await safe.del(name(k)); await clear(k, h); } catch { /* nothing left to read without its key */ } }),
  };
}
