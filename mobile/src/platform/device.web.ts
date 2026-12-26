import type { Store } from "@bytesized/shared/app/platform";

/** The screens opened in a computer's browser, for looking at them while building. Phones use device.ts. */
export const store: Store = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: k => localStorage.removeItem(k), keys: () => Object.keys(localStorage) };
export class NotThere extends Error {}
export async function fetchText(url: string, onBytes?: (n: number) => void, signal?: AbortSignal): Promise<string> { const r = await fetch(url, { signal }); if (r.status === 404) throw new NotThere("Not there"); if (!r.ok) throw new Error(`The download stopped (${r.status})`); const text = await r.text(); onBytes?.(text.length); return text; }
export const readAsset = async (uri: string): Promise<string> => (await fetch(uri)).text();
export const freeSpace = (): number | null => null;
