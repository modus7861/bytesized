import { p256 } from "@noble/curves/nist.js";
import type { Cert } from "./types";

/**
 * Whether an account may go on, and until when. The answer comes inside the access token, which the server signs with a key nobody else has, so a phone can check it
 * with no connection. Pure rules, covered by tests/lease.test.ts. packages/shared/app/access.ts keeps the state.
 */
export type Status = "active" | "paused" | "partial" | "terminated";
export const STATUSES: Status[] = ["active", "paused", "partial", "terminated"];
/** What "partial" still allows. Anything left out is allowed. */
export type Policy = { /** Lessons and lists only, no practice. */ view_only?: boolean; /** The only exams that open. */ tracks?: Cert[]; /** Minutes of practice a day. */ minutes?: number; downloads?: boolean; social?: boolean };
export type Signed = { status: Status; policy: Policy; version: number; /** When the lease ends, by the server's clock, in milliseconds. */ until: number; /** When it was signed. */ at: number; /** False while the server does not put leases in its tokens yet. */ full: boolean };
export type Told = { status: Status; policy: Policy; version: number; cause: "account" | "release" | "device"; admin: boolean };
export type Clock = { /** Server time minus this device's time. */ off: number; /** The latest moment known to have passed. Time never runs back behind it. */ top: number };
/** What the device remembers, in its safest store. */
export type Seal = { v: 1; uid: string; signed: Signed; told: Told | null; /** The server closed this sign-in. */ ended: boolean; clock: Clock; /** Practice so far today, in milliseconds. */ used: { day: string; ms: number }; keys: Key[] };
export type Key = { kid: string; x: string; y: string };

const HOUR = 3_600_000;
/** How long a phone may go without asking, until the server says otherwise. The same as the default in 0011_access_control.sql. */
export const GRACE = 72 * HOUR;
/** A clock may be a little off. Further back than this, with no connection, it was changed. */
export const SLACK = 10 * 60_000;

// ---------- reading a token ----------
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export function bytesOf(b64: string): Uint8Array { const out: number[] = []; let bits = 0, n = 0; for (const c of b64.replace(/=+$/, "")) { const i = ABC.indexOf(c); if (i < 0) throw new Error("Not base64url"); bits = ((bits << 6) | i) & 0xffffff; n += 6; if (n >= 8) { n -= 8; out.push((bits >> n) & 255); } } return Uint8Array.from(out); }
const ascii = (s: string) => Uint8Array.from(s, c => c.charCodeAt(0));
const words = (b: Uint8Array) => { let s = ""; for (const x of b) s += `%${x.toString(16).padStart(2, "0")}`; return decodeURIComponent(s); };
const json = (part: string): Record<string, unknown> => { const v = JSON.parse(words(bytesOf(part))); if (!v || typeof v !== "object") throw new Error("Not an object"); return v; };
const status = (v: unknown): Status | null => STATUSES.includes(v as Status) ? v as Status : null;
const CODES = ["CC", "SEC+", "CYSA+", "PT+"];
/** Only rules this version knows are kept. A rule it does not know closes practice, so an older app never lets through what a newer console forbids. */
export function readPolicy(v: unknown): Policy {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {}; const p: Policy = {};
  for (const [k, x] of Object.entries(v)) {
    if ((k === "view_only" || k === "downloads" || k === "social") && typeof x === "boolean") p[k] = x; else if (k === "minutes" && typeof x === "number" && x > 0) p.minutes = x;
    else if (k === "tracks" && Array.isArray(x)) p.tracks = x.filter(c => CODES.includes(c)); else p.view_only = true;
  } return p;
}
/** When a token says it was signed, without checking it. Only good for noticing that it is the one already known. */
export const signedAt = (token: string): number => { try { return Number(json(token.split(".")[1]).iat) * 1000 || 0; } catch { return 0; } };
export type Verdict = { ok: true; uid: string; signed: Signed } | { ok: false; why: "shape" | "key" | "signature" | "issuer" };
/** Reads the lease out of an access token, after checking who signed it. */
export function readToken(token: string, keys: Key[], url: string): Verdict {
  try {
    const [h, b, s, more] = token.split("."); if (!s || more !== undefined) return { ok: false, why: "shape" }; const head = json(h), body = json(b);
    if (head.alg !== "ES256") return { ok: false, why: "signature" }; const key = keys.find(k => k.kid === head.kid); if (!key) return { ok: false, why: "key" };
    const pub = new Uint8Array(65); pub[0] = 4; pub.set(bytesOf(key.x), 1); pub.set(bytesOf(key.y), 33);
    if (!p256.verify(bytesOf(s), ascii(`${h}.${b}`), pub, { lowS: false })) return { ok: false, why: "signature" };
    if (body.iss !== `${url}/auth/v1` || typeof body.sub !== "string" || typeof body.iat !== "number") return { ok: false, why: "issuer" };
    const at = body.iat * 1000; const l = body.lease as Record<string, unknown> | undefined; const st = status(l?.s);
    const signed: Signed = l && st && typeof l.u === "number" ? { status: st, policy: readPolicy(l.p), version: Number(l.v) || 0, until: l.u * 1000, at, full: true } : { status: "active", policy: {}, version: 0, until: at + GRACE, at, full: false };
    return { ok: true, uid: body.sub, signed };
  } catch { return { ok: false, why: "shape" }; }
}
export function readTold(v: unknown): Told | null {
  if (!v || typeof v !== "object") return null; const x = v as Record<string, unknown>; const st = status(x.status); if (!st) return null;
  return { status: st, policy: readPolicy(x.policy), version: Number(x.version) || 0, cause: x.cause === "release" || x.cause === "device" ? x.cause : "account", admin: x.admin === true };
}
export function readSeal(raw: string | null): Seal | null { try { const s = JSON.parse(raw ?? "null"); return s?.v === 1 && typeof s.uid === "string" && status(s.signed?.status) && Number.isFinite(s.signed.until) && Number.isFinite(s.clock?.top) ? s : null; } catch { return null; } }

// ---------- time that cannot be turned back ----------
export const nowBy = (c: Clock, device: number) => Math.max(device + c.off, c.top);
/** Moves time on. When the device's clock is behind what has already passed, only the time spent in the app counts. */
export const tick = (c: Clock, device: number, passed: number): Clock => ({ off: c.off, top: device + c.off >= c.top ? device + c.off : c.top + Math.max(0, passed) });
export const turnedBack = (c: Clock, device: number) => device + c.off < c.top - SLACK;

// ---------- the decision ----------
const RANK: Record<Status, number> = { active: 0, partial: 1, paused: 2, terminated: 3 };
/** Both rules at once: whatever either one forbids stays forbidden. */
export function narrow(a: Policy, b: Policy): Policy {
  const p: Policy = {}; if (a.view_only || b.view_only) p.view_only = true; for (const k of ["downloads", "social"] as const) if (a[k] === false || b[k] === false) p[k] = false;
  const m = Math.min(a.minutes ?? Infinity, b.minutes ?? Infinity); if (m < Infinity) p.minutes = m; if (a.tracks || b.tracks) p.tracks = (a.tracks ?? b.tracks)!.filter(c => !b.tracks || b.tracks.includes(c)); return p;
}
/** open: go on, within the policy. login: the server closed this sign-in. */
export type View = "open" | "paused" | "terminated" | "expired" | "clock" | "login";
export type Access = { view: View; policy: Policy; cause: Told["cause"]; until: number | null; admin: boolean };
export const FREE: Access = { view: "open", policy: {}, cause: "account", until: null, admin: false };
/** The signed word and the last thing the server said each hold on their own, so an answer changed on the way can close the app but never open it. */
export function decide(s: Seal | null, device: number, online: boolean): Access {
  if (!s) return FREE; const { signed, told } = s; const base = { policy: {}, cause: told?.cause ?? "account", until: signed.until, admin: told?.admin ?? false };
  if (told?.admin && told.status === "active" && !s.ended && nowBy(s.clock, device) < signed.until) return { ...base, view: "open" };
  const worst = told && RANK[told.status] > RANK[signed.status] ? told.status : signed.status;
  if (worst === "terminated") return { ...base, view: "terminated" }; if (s.ended) return { ...base, view: "login" }; if (worst === "paused") return { ...base, view: "paused" };
  if (!online && turnedBack(s.clock, device)) return { ...base, view: "clock" }; if (nowBy(s.clock, device) >= signed.until) return { ...base, view: "expired" };
  return { ...base, view: "open", policy: narrow(signed.status === "partial" ? signed.policy : {}, told?.status === "partial" ? told.policy : {}) };
}
/** Whether the signed lease should be renewed now: the server moved on, or more than half of it is gone. */
export function wantsFresh(s: Seal, device: number): boolean {
  const { signed: l, told: t } = s; if (!t) return false; if (l.full && t.version !== l.version) return true; if (t.cause === "account" && t.status !== l.status && l.full) return true;
  return t.status !== "paused" && t.status !== "terminated" && nowBy(s.clock, device) > l.at + (l.until - l.at) / 2;
}
export type Block = "path" | "view" | "minutes" | "downloads" | "social";
const STUDY = ["/home", "/map", "/lesson", "/play", "/recall", "/almanac"];
/** What a partial account may not open. `cert` is the exam the page is about. */
export function blockFor(at: string, p: Policy, cert: Cert | null, usedMs: number): Block | null {
  const on = (x: string) => at === x || at.startsWith(`${x}/`);
  if (p.social === false && (on("/squad") || on("/discuss"))) return "social"; if (p.downloads === false && on("/downloads")) return "downloads";
  if (p.tracks && cert && !p.tracks.includes(cert) && STUDY.some(on)) return "path"; if (on("/play") && p.view_only) return "view"; if (on("/play") && p.minutes !== undefined && usedMs >= p.minutes * 60_000) return "minutes"; return null;
}
