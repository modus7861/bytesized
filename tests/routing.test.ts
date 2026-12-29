import type { User } from "@supabase/supabase-js";
import { beforeEach, expect, test, vi } from "vitest";

// The four kinds of visitor and where each one lands. Storage and the network are stand-ins, everything else is the app's own code.
const store = new Map<string, string>(); const sent: unknown[] = []; let online = true;
vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
vi.stubGlobal("navigator", { get onLine() { return online; } });
vi.mock("../packages/shared/app/supabase", () => ({ sb: { auth: { updateUser: async (x: unknown) => { sent.push(x); return {}; } } } }));
const user = (meta: Record<string, unknown> = {}, id = "u1") => ({ id, user_metadata: meta }) as unknown as User;
const load = async () => { vi.resetModules(); return { ...(await import("../packages/shared/app/prefs")), ...(await import("../packages/shared/app/onboarding")) }; };
beforeEach(() => { store.clear(); sent.length = 0; online = true; });

test("without an account the app opens on the log-in page, whatever is saved on the device", async () => { const m = await load(); expect(m.entryFor(false, true, null, false)).toBe("/login"); m.savePath("CC"); expect(m.entryFor(false, true, null, false)).toBe("/login"); });
test("a new account starts with its welcome, even with progress from before", async () => { const m = await load(); m.savePath("CC"); expect(m.entryFor(true, true, user({ onboarding_completed: false }), false)).toBe("/welcome"); });
test("a returning learner goes to study, or to choose a path first", async () => { const m = await load(); expect(m.homeFor(user(), false)).toBe("/paths"); expect(m.homeFor(user({ path: "SEC+" }), false)).toBe("/home"); m.savePath("CC"); expect(m.homeFor(user(), false)).toBe("/home"); });
test("a remembered learner with no signal goes straight to study", async () => { const m = await load(); m.savePath("CC"); online = false; expect(m.entryFor(true, false, null, false)).toBe("/home"); m.savePath(null); expect(m.entryFor(true, false, null, false)).toBe("/paths"); online = true; expect(m.entryFor(true, false, null, false)).toBe(null); });
test("a super admin goes to the console, never to a welcome, a path or study", async () => { const m = await load(); m.savePath("CC"); for (const u of [null, user(), user({ onboarding_completed: false })]) expect(m.entryFor(true, true, u, true)).toBe("/console"); expect(m.homeFor(user({ path: "CC" }), true)).toBe("/console"); online = false; expect(m.entryFor(true, false, null, true)).toBe("/console"); expect(m.entryFor(false, true, null, true)).toBe("/login"); });
test("finishing the welcome is remembered here at once and sent to the account", async () => {
  const m = await load(); const u = user({ onboarding_completed: false }); m.syncOnboarding(u); expect(m.isFresh(u)).toBe(true); online = false; m.finishOnboarding("u1"); expect(m.isFresh(u)).toBe(false); expect(sent).toEqual([]);
  online = true; m.syncOnboarding(u); await Promise.resolve(); expect(sent).toEqual([{ data: { onboarding_completed: true } }]); expect((await load()).isFresh(u)).toBe(false); // still so after a reload
});
test("a welcome finished elsewhere does not repeat, and a new account on a shared device gets its own", async () => { const m = await load(); m.syncOnboarding(user({ onboarding_completed: true })); expect(m.isFresh(user({ onboarding_completed: false }))).toBe(false); expect(m.isFresh(user({ onboarding_completed: false }, "u2"))).toBe(true); });
test("the exam picked before signing up is kept for a week", async () => { const m = await load(); m.setIntent("CYSA+"); expect((await load()).intent()).toBe("CYSA+"); store.set("bs:intent", JSON.stringify({ cert: "CYSA+", at: Date.now() - 8 * 864e5 })); expect(m.intent()).toBe(null); });
