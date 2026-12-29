import { randomUUID } from "node:crypto";
import type { Platform, Store } from "@bytesized/shared/app/platform";

/** A phone for tests: the connection and the app going to the background are switches. The disk outlives a restart. */
const g = globalThis as unknown as { disk?: Map<string, string> }; const disk = (g.disk ??= new Map<string, string>());
const box = (m: Map<string, string>): Store => ({ getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: k => { m.delete(k); }, keys: () => [...m.keys()] });
const up = new Set<() => void>(), down = new Set<() => void>(), leave = new Set<() => void>(), back = new Set<() => void>(); const signal = ((globalThis as unknown as { signal?: { online: boolean } }).signal ??= { online: false }); let line: Promise<unknown> = Promise.resolve();
const on = (s: Set<() => void>) => (f: () => void) => { s.add(f); return () => { s.delete(f); }; };
export const PACKS_URL = "https://site.test/packs/";
export const phone = { signal(v: boolean) { if (v === signal.online) return; signal.online = v; (v ? up : down).forEach(f => f()); }, leave() { leave.forEach(f => f()); } };
export const platform: Platform = { supabaseUrl: "https://abcdefghijklmnopqrst.supabase.co", supabaseKey: "sb_publishable_for_tests_only", accountRequired: true, version: "1.0.0", store: box(disk), session: box(new Map()), online: () => signal.online, onOnline: on(up), onOffline: on(down), visible: () => true, onVisible: on(back), onLeave: on(leave), quiet: () => false, calm: () => true, exclusive(_n, run) { const mine = line.then(run); line = mine.catch(() => {}); return mine; }, uuid: () => randomUUID(), buzz: () => {}, theme: () => "dark", applyTheme: () => {}, vault: { getItem: async k => disk.get(`safe:${k}`) ?? null, setItem: async (k, v) => { disk.set(`safe:${k}`, v); }, removeItem: async k => { disk.delete(`safe:${k}`); } }, sealed: true, leaseKeys: [], device: () => ({ platform: "android", model: "Test phone", os: "Android 14", flags: [] }), arrivedOn: () => "", returnTo: p => `bytesized://${p}` };
