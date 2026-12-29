import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { p256 } from "@noble/curves/nist.js";
import { wipeDisk } from "./stand-ins/engine";
import { phone } from "./stand-ins/platform";

/** The remote switch from the phone's side, with a server that signs real leases: online, in airplane mode, past the lease, and after the app was killed. */
const b64 = (v: string | Uint8Array) => Buffer.from(v).toString("base64url"); const secret = p256.utils.randomSecretKey(); const pub = p256.getPublicKey(secret, false);
const key = { kid: "k1", x: b64(pub.slice(1, 33)), y: b64(pub.slice(33)) }; const MIN = 60_000; const T0 = Date.UTC(2026, 11, 29, 8);
type Srv = { status: string; policy: object; version: number; lease: number; session: any; asked: number; refused: boolean; out: ((e: string, s: null) => void)[] };
const srv: Srv = ((globalThis as any).srv ??= {}); const at = () => Math.floor(Date.now() / 1000);
const token = () => { const m = `${b64(JSON.stringify({ alg: "ES256", kid: "k1" }))}.${b64(JSON.stringify({ iss: "https://abcdefghijklmnopqrst.supabase.co/auth/v1", sub: "u1", iat: at(), lease: { s: srv.status, p: srv.policy, v: srv.version, u: at() + srv.lease * 60 } }))}`; return `${m}.${b64(p256.sign(Buffer.from(m), secret))}`; };
vi.mock("@bytesized/shared/app/supabase", () => ({ nameClient: () => {}, sb: {
  auth: { getSession: async () => ({ data: { session: srv.session } }), refreshSession: async () => { srv.session = srv.refused ? srv.session : { user: { id: "u1" }, access_token: token() }; return { data: { session: srv.refused ? null : srv.session } }; } },
  rpc: async (_n: string) => { srv.asked++; return { data: { status: srv.status, policy: srv.policy, version: srv.version, cause: "account", admin: false, now: at() }, error: null }; },
  channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel: async () => {}, from: () => { throw new Error("no uploads expected"); },
} }));
const boot = async () => { vi.resetModules(); const { platform } = await import("./stand-ins/platform"); platform.leaseKeys.splice(0, 9, key); const m = await import("@bytesized/shared/app/access"); await m.openAccess("u1"); return m; };
const signIn = async () => { const m = await boot(); srv.session = { user: { id: "u1" }, access_token: token() }; await m.signedIn(srv.session); return m; };
const set = (status: string, policy: object = {}) => { srv.status = status; srv.policy = policy; srv.version++; }; const pass = (min: number) => vi.setSystemTime(Date.now() + min * MIN);
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] }); vi.setSystemTime(T0); wipeDisk(); (globalThis as any).disk?.clear(); Object.assign(srv, { status: "active", policy: {}, version: 1, lease: 5, session: null, asked: 0, refused: false }); phone.signal(true); });
afterEach(() => vi.useRealTimers());

describe("the remote switch on a phone", () => {
  it("works in airplane mode until the lease ends, stays shut after a restart, and opens on the next connection", async () => {
    let m = await signIn(); expect(m.accessNow().view).toBe("open"); phone.signal(false); pass(4); m = await boot(); expect(m.accessNow().view).toBe("open");
    pass(2); m = await boot(); expect(m.accessNow().view).toBe("expired"); expect(m.isOpen()).toBe(false); phone.signal(true); await m.ask(); expect(m.accessNow().view).toBe("open");
  });
  it("a tester who goes offline after a pause was given is stopped by the lease, and then by the pause", async () => { const m = await signIn(); phone.signal(false); set("paused"); pass(3); await m.ask(); expect(m.accessNow().view).toBe("open"); pass(3); await m.ask(); expect(m.accessNow().view).toBe("expired"); phone.signal(true); await m.ask(); expect(m.accessNow().view).toBe("paused"); });
  it("pauses at the next question to the server, survives a restart offline, and resumes", async () => { let m = await signIn(); set("paused"); await m.ask(); expect(m.accessNow().view).toBe("paused"); phone.signal(false); m = await boot(); expect(m.accessNow().view).toBe("paused"); phone.signal(true); set("active"); await m.ask(); await m.ask(); expect(m.accessNow().view).toBe("open"); });
  it("keeps the limits of a partial account offline", async () => { let m = await signIn(); set("partial", { tracks: ["CC"], minutes: 15 }); await m.ask(); phone.signal(false); m = await boot(); expect(m.accessNow()).toMatchObject({ view: "open", policy: { tracks: ["CC"], minutes: 15 } }); });
  it("ends a terminated account, online and after a restart", async () => { let m = await signIn(); set("terminated"); await m.ask(); expect(m.accessNow().view).toBe("terminated"); m.signedOut(); srv.session = null; phone.signal(false); m = await boot(); expect(m.accessNow().view).toBe("terminated"); });
  it("a sign-in the server closed asks to log in, and one the learner closed does not", async () => { let m = await signIn(); m.signedOut(); expect(m.accessNow().view).toBe("login"); pass(1); m = await signIn(); expect(m.accessNow().view).toBe("open"); m.willLeave(); m.signedOut(); expect(m.accessNow().view).toBe("open"); });
  it("does not run on when the clock is set back offline", async () => { let m = await signIn(); phone.signal(false); pass(-60 * 24); m = await boot(); expect(m.accessNow().view).toBe("clock"); expect(m.flags()).toContain("clock"); phone.signal(true); await m.ask(); expect(m.accessNow().view).toBe("open"); });
  it("a token nobody signed never opens a held account", async () => { const m = await signIn(); set("paused"); await m.ask(); pass(1); srv.status = "active"; const [h, b] = token().split("."); srv.status = "paused"; await m.accept({ user: { id: "u1" }, access_token: `${h}.${b}.${b64(new Uint8Array(64).fill(7))}` } as any); expect(m.accessNow().view).toBe("paused"); expect(m.flags()).toContain("lease"); });
});
