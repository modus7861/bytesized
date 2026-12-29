import { beforeEach, expect, test, vi } from "vitest";

// An address opens the app, and only what the app does with it is checked here. The server is a stand-in.
const asked: [string, unknown][] = []; let fails = false; const answer = async () => (fails ? { data: {}, error: { message: "expired" } } : { data: {}, error: null });
vi.mock("@bytesized/shared/app/supabase", () => ({ arrive: () => {}, sb: { auth: { exchangeCodeForSession: (c: string) => { asked.push(["code", c]); return answer(); }, verifyOtp: (x: unknown) => { asked.push(["otp", x]); return answer(); }, setSession: (x: unknown) => { asked.push(["session", x]); return answer(); } } } }));
vi.mock("@bytesized/shared/app/env", () => ({ envOk: true }));
const load = async () => { vi.resetModules(); const { platform } = await import("@bytesized/platform"); platform.store.removeItem("bs:reset"); return { ...(await import("../src/app/+native-intent")), ...(await import("@bytesized/shared/app/resetting")) }; }; const open = (m: Awaited<ReturnType<typeof load>>, path: string) => m.redirectSystemPath({ path, initial: true });
beforeEach(() => { asked.length = 0; fails = false; });

test("a reset link in any form leads to the new password page, and the app stays closed until it is set", async () => {
  for (const [path, how] of [["bytesized://reset-password?code=abc123", "code"], ["bytesized:///reset-password?code=abc123", "code"], ["bytesized://auth/confirm?token_hash=pkce_0123456789abcdef&type=recovery", "otp"], ["https://bytesized-alpha.vercel.app/auth/confirm?token_hash=0123456789abcdef0&type=recovery", "otp"], ["bytesized://reset-password#access_token=a&refresh_token=b&type=recovery", "session"], ["bytesized://account?code=old", "code"]] as const) {
    const m = await load(); asked.length = 0; expect(open(m, path)).toBe("/reset-password"); expect(m.resetting(), path).toBe(true); await Promise.resolve(); await new Promise(r => setTimeout(r)); expect(m.resetting()).toBe(true); expect(asked.map(a => a[0])).toEqual([how]); }
});
test("a used or expired reset link says so on the same page and locks nothing", async () => {
  let m = await load(); expect(open(m, "bytesized://reset-password?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid")).toBe("/reset-password"); expect(m.resetting()).toBe(false); expect(asked).toEqual([]);
  fails = true; m = await load(); expect(open(m, "bytesized://reset-password?code=used")).toBe("/reset-password"); await new Promise(r => setTimeout(r)); expect(m.resetting()).toBe(false);
});
test("a log-in link goes to the log-in page, and any other address is left alone", async () => { const m = await load(); expect(open(m, "bytesized://login?code=abc")).toBe("/login"); expect(m.resetting()).toBe(false); asked.length = 0; for (const p of ["/lesson/3", "bytesized://home", "/play?mode=level"]) expect(open(m, p)).toBe(p); expect(asked).toEqual([]); });
