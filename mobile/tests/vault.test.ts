import { describe, expect, it } from "vitest";
import { vaultOver, type Safe } from "../src/platform/chunks";

const KEY = "sb-x-auth-token"; const session = (n: number) => JSON.stringify({ access_token: "t".repeat(n), user: { name: "Zoë 学" } });
function phone(old: Record<string, string> = {}) {
  const safe = new Map<string, string>(); const plain = new Map(Object.entries(old)); let refuse = -1;
  const s: Safe = { get: async k => { if (refuse === 0) throw new Error("keystore"); return safe.get(k) ?? null; }, set: async (k, v) => { if (refuse === 0) throw new Error("keystore"); if (refuse > 0) refuse--; expect(new TextEncoder().encode(v).length).toBeLessThanOrEqual(2048); safe.set(k, v); }, del: async k => { safe.delete(k); } };
  const o = { getItem: (k: string) => plain.get(k) ?? null, setItem: (k: string, v: string) => { plain.set(k, v); }, removeItem: (k: string) => { plain.delete(k); } };
  return { safe, plain, open: () => vaultOver(s, o), failAfter: (n: number) => { refuse = n; } };
}
describe("the sign-in vault", () => {
  it("keeps a long session in pieces and gives the same one back after a restart", async () => { const p = phone(); await p.open().setItem(KEY, session(5000)); expect(JSON.parse((await p.open().getItem(KEY))!)).toEqual(JSON.parse(session(5000))); expect(p.plain.size).toBe(0); });
  it("leaves no pieces behind when the session changes or ends", async () => { const p = phone(); const v = p.open(); await v.setItem(KEY, session(9000)); await v.setItem(KEY, session(100)); expect(p.safe.size).toBe(2); await v.removeItem(KEY); expect(p.safe.size).toBe(0); expect(await p.open().getItem(KEY)).toBeNull(); });
  it("moves a sign-in from the last version over once, so nobody has to log in again", async () => { const p = phone({ [KEY]: session(4000) }); expect(await p.open().getItem(KEY)).toBe(session(4000)); expect(p.plain.size).toBe(0); expect(JSON.parse((await p.open().getItem(KEY))!)).toEqual(JSON.parse(session(4000))); });
  it("still has the old session if the app closes halfway through saving a new one", async () => { const p = phone(); await p.open().setItem(KEY, session(4000)); p.failAfter(1); await p.open().setItem(KEY, session(6000)); p.failAfter(-1); expect(JSON.parse((await p.open().getItem(KEY))!)).toEqual(JSON.parse(session(4000))); });
  it("works until the app closes on a phone whose keystore refuses", async () => { const p = phone(); p.failAfter(0); const v = p.open(); await v.setItem(KEY, session(50)); expect(await v.getItem(KEY)).toBe(session(50)); });
});
