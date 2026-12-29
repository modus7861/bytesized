import { useEffect, useState, useSyncExternalStore } from "react";
import { platform } from "@bytesized/platform";
import type { Session } from "@supabase/supabase-js";
import { blockFor, decide, FREE, GRACE, nowBy, readSeal, readTold, readToken, signedAt, tick, turnedBack, wantsFresh, type Access, type Key, type Seal } from "../lease";
import { dayOf } from "../streak";
import { holdUploads, syncState } from "./bytesizedDb";
import { SUPABASE_URL } from "./env";
import { nameClient, sb } from "./supabase";

/**
 * Keeps the answer to "may this account go on?" and asks again whenever it can: when the app opens, comes back, reconnects, every few minutes, and the moment an
 * administrator changes something. The device's copy lives in platform.vault, which on a phone is the Keystore or Keychain.
 */
const SEAL = "bs-access"; const EVERY = 5 * 60_000, BEAT = 60_000;
type State = { ready: boolean; asking: boolean; seal: Seal | null; access: Access; /** The last time the server answered. */ heard: number; /** Whether the first question since signing in is over. */ settled: boolean };
let state: State = { ready: false, asking: false, seal: null, access: FREE, heard: 0, settled: false };
const subs = new Set<() => void>(); const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const same = (a: Access, b: Access) => JSON.stringify(a) === JSON.stringify(b);
function put(p: Partial<State>) { const next = { ...state, ...p }; const access = decide(next.seal, Date.now(), platform.online()); state = { ...next, access: same(access, state.access) ? state.access : access }; subs.forEach(f => f()); }
let writing: Promise<unknown> = Promise.resolve();
function save(seal: Seal | null) { put({ seal }); writing = writing.then(() => (seal ? platform.vault.setItem(SEAL, JSON.stringify(seal)) : platform.vault.removeItem(SEAL))).catch(() => {}); }
const change = (f: (s: Seal) => Seal) => { if (state.seal) save(f(state.seal)); };

export const useAccess = () => useSyncExternalStore(watch, () => state.access, () => state.access);
/** Whether this very account is a super admin. Kept on the device with its lease, so no learner page flashes up first and it also holds with no signal. It only picks the pages: the server checks every admin call by itself. */
export const isAdmin = (id: string | null) => !!id && state.seal?.uid === id && state.access.admin;
export const useAdmin = (id: string | null) => useSyncExternalStore(watch, () => isAdmin(id), () => false);
export const useAccessReady = () => useSyncExternalStore(watch, () => state.ready, () => state.ready);
export const useAsking = () => useSyncExternalStore(watch, () => state.asking, () => state.asking);
export const useSettled = () => useSyncExternalStore(watch, () => state.settled, () => state.settled);
/** True once the server said who has just signed in, or after four seconds without an answer. Until then nobody knows whether to open study or the console. */
export function useSettledSoon(on: boolean) { const yes = useSettled(); const [late, setLate] = useState(false); useEffect(() => { if (!on || yes) return; const t = setTimeout(() => setLate(true), 4000); return () => clearTimeout(t); }, [on, yes]); return yes || late; }
export const accessNow = () => state.access;
/** Practice, downloads and uploads ask this before they start, so a page that is already open cannot go on either. */
export const isOpen = () => state.access.view === "open";
holdUploads(() => (state.access.view !== "open" || state.access.admin ? "all" : state.access.policy.view_only ? "up" : null));

// ---------- what this device says about itself ----------
let packs = () => 0; export const countPacks = (f: () => number) => { packs = f; };
const said = new Set<string>();
/** Signs of a changed app or device. They are reported and can only take access away. Nothing on the device is touched. */
export const flags = () => [...new Set([...platform.device().flags, ...said])].sort();
export const clientName = () => { const f = flags(); return `bytesized-${platform.device().platform}/${platform.version}${f.length ? `;flags=${f.join(",")}` : ""}`; };
nameClient(clientName);
const ID = "bs:device"; function deviceId() { try { let id = platform.store.getItem(ID); if (!id) platform.store.setItem(ID, id = platform.uuid()); return id; } catch { return null; } }
function report() { const d = platform.device(); const s = syncState(); return { id: deviceId(), platform: d.platform, build: platform.version, model: d.model, os: d.os, packs: String(packs()), pending: String(s.pending + (s.held ?? 0)), failed: String(s.failed), last_sync: s.lastSync ?? "" }; }

// ---------- hearing from the server ----------
const seed = (uid: string, now = Date.now()): Seal => ({ v: 1, uid, signed: { status: "active", policy: {}, version: 0, until: now + GRACE, /* older than any real one */ at: 0, full: false }, told: null, ended: false, clock: { off: 0, top: now }, used: { day: "", ms: 0 }, keys: [] });
const keysOf = (s: Seal | null): Key[] => [...platform.leaseKeys, ...(s?.keys ?? [])];
async function askKeys(): Promise<Key[]> { try { const r = await fetch(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`); const { keys } = await r.json() as { keys: (Key & { alg: string })[] }; return keys.filter(k => k.alg === "ES256").map(({ kid, x, y }) => ({ kid, x, y })); } catch { return []; } }
let checked = "";
/** Takes the lease out of a token the server has just given. A token that was not signed by the server changes nothing, except that it is reported. */
export async function accept(session: Session): Promise<void> {
  const token = session.access_token; if (token === checked) return; const old = state.seal?.uid === session.user.id ? state.seal : null; if (platform.sealed && old && signedAt(token) === old.signed.at) { checked = token; return; } let more: Key[] = [];
  let r = readToken(token, keysOf(old), SUPABASE_URL); if (!r.ok && r.why === "key" && platform.online()) { more = await askKeys(); if (more.length) r = readToken(token, [...keysOf(old), ...more], SUPABASE_URL); } // the server has a new key
  if (!r.ok) { if (r.why !== "key" || more.length) said.add("lease"); if (!old) save({ ...seed(session.user.id), signed: { ...seed(session.user.id).signed, until: 0 } }); return; }
  checked = token; said.delete("lease"); if (r.uid !== session.user.id) return; const now = Date.now(); const s = state.seal?.uid === r.uid ? state.seal : seed(r.uid); if (r.signed.at < s.signed.at && s.signed.full) return; // an older one never replaces a newer one
  const fresh = r.signed.at > s.signed.at || !old; // a token never seen before has just come from the server, so it also says what time it is
  save({ ...s, signed: r.signed, ended: fresh ? false : s.ended, clock: fresh && platform.online() ? { off: r.signed.at - now, top: r.signed.at } : s.clock, keys: more.length ? more : s.keys });
}
let asking: Promise<void> | null = null; let again = false; let renewed = { at: 0, version: -1 };
/** Asks the server, and renews the signed lease when there is a reason to. */
export function ask(): Promise<void> {
  if (asking) { again = true; return asking; } if (!platform.online()) { put({}); return Promise.resolve(); }
  put({ asking: true });
  asking = (async () => {
    const { data: { session } } = await sb.auth.getSession(); if (!session) return; await accept(session);
    const { data, error } = await sb.rpc("my_access", { p_device: report() }); const now = Date.now();
    if (error) return; const told = readTold(data); if (!told) return; // no answer, or a server that has no switch yet: what is known stays
    const server = Number((data as { now?: number }).now) * 1000; const s = state.seal?.uid === session.user.id ? state.seal : seed(session.user.id); const straight = said.delete("clock");
    save({ ...s, told, clock: Number.isFinite(server) ? { off: server - now, top: server } : s.clock }); put({ heard: now }); if (straight && told.cause === "device") again = true; // the clock was the only thing wrong, and it is right again
    if (wantsFresh(state.seal!, now) && (told.version !== renewed.version || now - renewed.at > 20_000)) { renewed = { at: now, version: told.version }; const r = await sb.auth.refreshSession(); if (r.data.session) await accept(r.data.session); }
  })().catch(() => {}).finally(() => { asking = null; put({ asking: false }); if (again) { again = false; void ask(); } });
  return asking;
}

// ---------- signing in and out ----------
let leaving = 0; const LEFT = "bs:left";
/** The learner chose to sign out, on this page or in another tab. Anything else that ends a sign-in was the server's doing. */
export const willLeave = () => { leaving = Date.now(); try { platform.store.setItem(LEFT, String(leaving)); } catch { /* storage blocked */ } };
const chosen = () => { let at = leaving; try { at = Math.max(at, Number(platform.store.getItem(LEFT)) || 0); } catch { /* storage blocked */ } return Date.now() - at < 15_000; };
export function signedOut() { stopListening(); put({ settled: false }); checked = ""; if (!chosen()) change(s => ({ ...s, ended: true })); }
export async function signedIn(session: Session) { await accept(session); listen(session.user.id); await ask(); put({ settled: true }); }

let live: { uid: string; stop: () => void } | null = null;
const stopListening = () => { live?.stop(); live = null; };
/** An open app hears about a change at once. It is let go in the background, where the next return asks anyway. */
function listen(uid: string) {
  if (live?.uid === uid || !platform.visible()) return; stopListening();
  const c = sb.channel(`access-${uid}`).on("postgres_changes", { event: "UPDATE", schema: "public", table: "account_controls", filter: `user_id=eq.${uid}` }, x => { if (Number((x.new as { version?: number }).version) !== state.seal?.told?.version) void ask(); }).subscribe();
  live = { uid, stop: () => { void sb.removeChannel(c).catch(() => {}); } };
}

// ---------- time ----------
let practicing = false; /** Practice pages say when they are open, so a daily limit counts practice and nothing else. */
export const usePractice = (on: boolean) => useEffect(() => { if (!on) return; practicing = true; return () => { beat(); practicing = false; }; }, [on]);
let beaten = 0; const steady = () => (typeof performance === "undefined" ? Date.now() : performance.now());
function beat() {
  const now = steady(), passed = beaten ? now - beaten : 0; beaten = now; const s = state.seal; if (!s) return; if (turnedBack(s.clock, Date.now())) said.add("clock"); const clock = tick(s.clock, Date.now(), passed); const day = dayOf(nowBy(clock, Date.now()));
  save({ ...s, clock, used: { day, ms: (s.used.day === day ? s.used.ms : 0) + (practicing ? Math.min(passed, 2 * BEAT) : 0) } });
}
let opened: Promise<void> | null = null;
/** Reads what this device knows. Nothing that needs an account is drawn before this is done. `member` is who the device remembers, if anyone. */
export function openAccess(member: string | null): Promise<void> {
  return opened ??= (async () => {
    let seal: Seal | null = null; try { seal = readSeal(await platform.vault.getItem(SEAL)); } catch { /* the keystore lost its key: signing in again makes a new one */ }
    if (!seal && member && !state.seal) save(seed(member)); else if (!state.seal) put({ seal }); if (state.seal && turnedBack(state.seal.clock, Date.now())) said.add("clock"); put({ ready: true }); beaten = steady();
    setInterval(() => { if (platform.visible()) beat(); }, BEAT); setInterval(() => { if (platform.visible() && Date.now() - state.heard > EVERY - BEAT) void ask(); }, EVERY);
    platform.onVisible(() => { beaten = steady(); put({}); void sb.auth.getSession().then(({ data }) => { if (data.session) listen(data.session.user.id); }).catch(() => {}); void ask(); }); platform.onLeave(() => { beat(); beaten = 0; stopListening(); }); platform.onOnline(() => void ask()); platform.onOffline(() => put({}));
  })();
}
export const usedToday = () => { const s = state.seal; return s && s.used.day === dayOf(nowBy(s.clock, Date.now())) ? s.used.ms : 0; };
export const useBlock = (at: string, cert: Parameters<typeof blockFor>[2]) => useSyncExternalStore(watch, () => blockFor(at, state.access.policy, cert, usedToday()), () => null);
