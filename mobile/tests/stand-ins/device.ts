/** The site the phone downloads from. A test fills `site` and can break it halfway. */
export class NotThere extends Error {}
const web = ((globalThis as unknown as { web?: { site: Map<string, string>; budget: number } }).web ??= { site: new Map(), budget: Infinity });
export const site = web.site; export const breakAfter = (files: number) => { web.budget = files; };
export async function fetchText(url: string, onBytes?: (n: number) => void): Promise<string> { const name = url.replace(/^.*\/packs\//, ""); await new Promise(r => setTimeout(r, 1)); if (web.budget-- <= 0) throw new Error("The connection dropped"); const text = site.get(name); if (text === undefined) throw new NotThere("Not there"); onBytes?.(text.length); return text; }
