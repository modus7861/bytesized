import { p256 } from "@noble/curves/nist.js";
import { describe, expect, it } from "vitest";
import { blockFor, decide, GRACE, narrow, readPolicy, readSeal, readToken, readTold, tick, turnedBack, wantsFresh, type Key, type Policy, type Seal, type Status } from "../packages/shared/lease";

/** Tokens signed here with throwaway keys, shaped like the ones the server signs. */
const b64 = (v: string | Uint8Array) => Buffer.from(v).toString("base64url"); const secret = p256.utils.randomSecretKey(), other = p256.utils.randomSecretKey();
const keyOf = (s: Uint8Array, kid: string): Key => { const p = p256.getPublicKey(s, false); return { kid, x: b64(p.slice(1, 33)), y: b64(p.slice(33)) }; };
const URL_ = "https://abcdefghijklmnopqrst.supabase.co"; const keys = [keyOf(secret, "k1")]; const T0 = Date.UTC(2026, 11, 29, 8); const MIN = 60_000, HOUR = 60 * MIN;
const sign = (body: object, by = secret, head: object = { alg: "ES256", kid: "k1" }) => { const m = `${b64(JSON.stringify(head))}.${b64(JSON.stringify(body))}`; return `${m}.${b64(p256.sign(Buffer.from(m), by))}`; };
const body = (lease?: object) => ({ iss: `${URL_}/auth/v1`, sub: "u1", iat: T0 / 1000, ...(lease ? { lease } : {}) });
const seal = (status: Status, x: { policy?: Policy; until?: number; told?: object | null; ended?: boolean; full?: boolean; version?: number } = {}): Seal => ({ v: 1, uid: "u1", signed: { status, policy: x.policy ?? {}, version: x.version ?? 1, until: x.until ?? T0 + HOUR, at: T0, full: x.full ?? true }, told: x.told ? readTold({ version: 1, ...x.told }) : null, ended: x.ended ?? false, clock: { off: 0, top: T0 }, used: { day: "", ms: 0 }, keys: [] });

describe("the signed lease", () => {
  it("reads what the server signed", () => { const r = readToken(sign(body({ s: "partial", p: { tracks: ["CC"], minutes: 15 }, v: 7, u: T0 / 1000 + 300 })), keys, URL_); expect(r).toMatchObject({ ok: true, uid: "u1", signed: { status: "partial", policy: { tracks: ["CC"], minutes: 15 }, version: 7, until: T0 + 5 * MIN, full: true } }); });
  it("refuses a changed body, another signer, an unknown key, no signature and another project", () => {
    const good = sign(body({ s: "paused", p: {}, v: 1, u: T0 / 1000 })); const [h, , s] = good.split("."); const forged = `${h}.${b64(JSON.stringify(body({ s: "active", p: {}, v: 1, u: 9e9 })))}.${s}`;
    expect(readToken(forged, keys, URL_)).toEqual({ ok: false, why: "signature" }); expect(readToken(sign(body(), other), keys, URL_)).toEqual({ ok: false, why: "signature" }); expect(readToken(sign(body(), other, { alg: "ES256", kid: "k2" }), keys, URL_)).toEqual({ ok: false, why: "key" });
    expect(readToken(`${b64(JSON.stringify({ alg: "none", kid: "k1" }))}.${b64(JSON.stringify(body()))}.${b64("x")}`, keys, URL_)).toEqual({ ok: false, why: "signature" }); expect(readToken(good, keys, "https://zzzzzzzzzzzzzzzzzzzz.supabase.co")).toEqual({ ok: false, why: "issuer" }); expect(readToken("nonsense", keys, URL_)).toEqual({ ok: false, why: "shape" });
  });
  it("gives three days while the server puts no lease in its tokens", () => { const r = readToken(sign(body()), keys, URL_); expect(r.ok && r.signed).toMatchObject({ status: "active", until: T0 + GRACE, full: false }); });
  it("closes practice for a rule it does not know", () => { expect(readPolicy({ night_only: true })).toEqual({ view_only: true }); expect(readPolicy({ tracks: ["CC", "XX"] })).toEqual({ tracks: ["CC"] }); });
  it("treats a damaged seal as none", () => { expect(readSeal("{")).toBeNull(); expect(readSeal(JSON.stringify({ v: 1, uid: "u" }))).toBeNull(); expect(readSeal(JSON.stringify(seal("active")))).not.toBeNull(); });
});
describe("the decision", () => {
  it("opens an active lease and ends it on time, with or without a connection", () => { for (const online of [true, false]) { expect(decide(seal("active"), T0 + 59 * MIN, online).view).toBe("open"); expect(decide(seal("active"), T0 + HOUR, online).view).toBe("expired"); } });
  it("the stricter of the signed word and the server's last answer wins, both ways round", () => {
    expect(decide(seal("active", { told: { status: "paused" } }), T0, true).view).toBe("paused"); expect(decide(seal("paused", { told: { status: "active" } }), T0, true).view).toBe("paused"); expect(decide(seal("active", { told: { status: "terminated" } }), T0, false).view).toBe("terminated"); expect(decide(seal("active", { ended: true }), T0, true).view).toBe("login");
  });
  it("a clock set back cannot stretch a lease", () => {
    let c = { off: 0, top: T0 }; c = tick(c, T0 + 50 * MIN, 0); const back = T0 - 24 * HOUR; expect(turnedBack(c, back)).toBe(true); expect(decide({ ...seal("active"), clock: c }, back, false).view).toBe("clock");
    c = tick(c, back, 11 * MIN); expect(decide({ ...seal("active"), clock: c }, back, true).view).toBe("expired");
  });
  it("adds up limits, and never loosens one", () => { expect(narrow({ tracks: ["CC", "SEC+"], minutes: 30 }, { tracks: ["SEC+", "PT+"], minutes: 15, social: false })).toEqual({ tracks: ["SEC+"], minutes: 15, social: false }); expect(narrow({ tracks: ["CC"] }, { tracks: ["PT+"] }).tracks).toEqual([]); });
  it("a super admin is never held by an old lease word", () => { expect(decide(seal("paused", { told: { status: "active", admin: true } }), T0, true)).toMatchObject({ view: "open", admin: true }); });
  it("asks for a new lease when half is gone or the server moved on", () => { const s = seal("active", { told: { status: "active" } }); expect(wantsFresh(s, T0 + 10 * MIN)).toBe(false); expect(wantsFresh(s, T0 + 31 * MIN)).toBe(true); expect(wantsFresh(seal("active", { told: { status: "active", version: 2 } }), T0)).toBe(true); });
});
describe("a partial account", () => {
  it("opens the lesson but not the drill when it is view only", () => { const p = { view_only: true }; expect(blockFor("/lesson", p, "CC", 0)).toBeNull(); expect(blockFor("/play", p, "CC", 0)).toBe("view"); });
  it("keeps other exams shut, and only those", () => { const p: Policy = { tracks: ["CC"] }; expect(blockFor("/map", p, "CC", 0)).toBeNull(); for (const at of ["/map", "/lesson", "/play", "/almanac", "/home"]) expect(blockFor(at, p, "SEC+", 0)).toBe("path"); expect(blockFor("/account", p, "SEC+", 0)).toBeNull(); });
  it("stops practice after the day's minutes, and closes downloads and community", () => { expect(blockFor("/play", { minutes: 15 }, "CC", 14 * MIN)).toBeNull(); expect(blockFor("/play", { minutes: 15 }, "CC", 15 * MIN)).toBe("minutes"); expect(blockFor("/downloads", { downloads: false }, "CC", 0)).toBe("downloads"); expect(blockFor("/squad", { social: false }, "CC", 0)).toBe("social"); });
});
