import type { User } from "@supabase/supabase-js";
import { beforeEach, expect, test, vi } from "vitest";
import { decodeAvatar } from "../packages/shared/avatar";

// One account, two devices, one server. The server follows supabase/migrations/0012: the newest choice wins, by its age.
const WHALE = "v3.whale.cyan.none.none", DOG = "v3.shihtzu.amber.glasses.zaabc", OWL = "v3.owl.cobalt.none.cap"; const look = (v: string) => decodeAvatar(v)!;
type Row = { avatar_id: string | null; avatar_accessories: string | null; avatar_updated_at: string | null }; let row: Row, down = false, older = false; const live = new Set<(x: { new: Row }) => void>(); let calls: string[] = [], meta: unknown[] = [];
const sb = {
  auth: { updateUser: async (x: unknown) => { meta.push(x); return {}; } }, removeChannel: async () => {},
  channel: () => { let f: (x: { new: Row }) => void; const c = { on: (_: string, _w: unknown, g: typeof f) => { f = g; return c; }, subscribe: () => { live.add(f); return c; } }; return c; },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => { calls.push("read"); if (down) throw new Error("fetch failed"); return older ? { data: null, error: { code: "42703" } } : { data: { ...row }, error: null }; } }) }) }),
  rpc: async (_: string, a: { p_id: string; p_accessories: string; p_age_ms: number }) => { calls.push("save"); if (down) return { data: null, error: { code: "", message: "fetch failed" } }; if (older) return { data: null, error: { code: "PGRST202" } }; const at = Date.now() + skew.server - a.p_age_ms; if (!row.avatar_updated_at || Date.parse(row.avatar_updated_at) <= at) { row = { avatar_id: a.p_id, avatar_accessories: a.p_accessories, avatar_updated_at: new Date(at).toISOString() }; live.forEach(f => f({ new: { ...row } })); } return { data: [{ ...row }], error: null }; },
};
const skew = { server: 0 }; vi.mock("../packages/shared/app/supabase", () => ({ sb }));
type Device = { store: Map<string, string>; online: boolean }; let using: Device; const device = (): Device => ({ store: new Map(), online: true });
vi.stubGlobal("localStorage", { getItem: (k: string) => using.store.get(k) ?? null, setItem: (k: string, v: string) => void using.store.set(k, v), removeItem: (k: string) => void using.store.delete(k) }); vi.stubGlobal("navigator", { get onLine() { return using.online; } });
const user = (m: Record<string, unknown> = {}, id = "u1") => ({ id, user_metadata: m }) as unknown as User;
const open = async (d: Device) => { using = d; vi.resetModules(); return import("../packages/shared/app/prefs"); }; const rest = () => vi.advanceTimersByTimeAsync(5);
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-29T08:00:00Z")); row = { avatar_id: null, avatar_accessories: null, avatar_updated_at: null }; down = older = false; live.clear(); calls = []; meta = []; skew.server = 0; });

test("a character chosen on one device shows on the other at once, and again after it is reopened", async () => {
  const first = device(); const a = await open(first); a.openPrefs(user()); await rest(); const second = device(); const b = await open(second); b.openPrefs(user()); await rest();
  a.saveAvatar(look(WHALE)); await rest(); expect(b.avatarNow().kind).toBe("whale"); vi.advanceTimersByTime(60_000); a.saveAvatar(look(DOG)); await rest(); expect(row).toMatchObject({ avatar_id: "shihtzu", avatar_accessories: "amber.glasses.zaabc" }); expect(b.avatarNow()).toEqual(look(DOG)); expect(a.lookSaved() && b.lookKnown()).toBe(true);
  live.clear(); using = first; vi.advanceTimersByTime(60_000); a.saveAvatar(look(OWL)); await rest(); expect(b.avatarNow().kind).toBe("shihtzu"); const again = await open(second); expect(again.avatarNow().kind).toBe("shihtzu"); again.openPrefs(user()); await rest(); expect(again.avatarNow()).toEqual(look(OWL)); expect(meta).toEqual([]);
});
test("a failed save waits here, survives a restart and is sent again by itself", async () => {
  const d = device(); const a = await open(d); a.openPrefs(user()); await rest(); down = true; a.saveAvatar(look(DOG)); await rest(); expect(a.lookSaved()).toBe(false); expect(a.avatarNow().kind).toBe("shihtzu"); expect(row.avatar_id).toBeNull();
  down = false; await vi.advanceTimersByTimeAsync(9000); expect(row.avatar_id).toBe("shihtzu"); expect(a.lookSaved()).toBe(true);
  down = true; a.saveAvatar(look(WHALE)); await rest(); down = false; vi.clearAllTimers(); const b = await open(d); expect(b.lookSaved()).toBe(false); b.openPrefs(user()); await rest(); expect(row.avatar_id).toBe("whale");
});
test("offline, the newest choice wins when both devices are back, whatever their clocks say", async () => {
  const x = device(), y = device(); let a = await open(x); a.openPrefs(user()); await rest(); x.online = false; a.saveAvatar(look(WHALE)); vi.advanceTimersByTime(3600_000); y.online = false; const b = await open(y); b.openPrefs(user()); b.saveAvatar(look(DOG)); vi.advanceTimersByTime(3600_000);
  skew.server = 5 * 864e5; y.online = true; await b.syncLook(); expect(row.avatar_id).toBe("shihtzu"); x.online = true; a = await open(x); a.openPrefs(user()); await rest(); expect(row.avatar_id).toBe("shihtzu"); expect(a.avatarNow()).toEqual(look(DOG));
});
test("a stale copy never replaces the profile, and another account's character is never taken over", async () => {
  row = { avatar_id: "shihtzu", avatar_accessories: "amber.glasses.zaabc", avatar_updated_at: "2026-12-29T07:00:00.123456+00:00" }; const d = device(); d.store.set("bs:avatar", JSON.stringify({ value: WHALE, at: "2026-12-26T00:00:00.000Z", owner: "u1" }));
  const a = await open(d); a.openPrefs(user({ avatar: WHALE, avatar_at: "2026-12-26T00:00:00.000Z" })); await rest(); expect(a.avatarNow()).toEqual(look(DOG)); expect(row.avatar_id).toBe("shihtzu");
  a.endPrefsSession(); row = { avatar_id: null, avatar_accessories: null, avatar_updated_at: null }; a.openPrefs(user({}, "u2")); await rest(); expect(a.avatarNow().kind).toBe("bot"); expect(row.avatar_id).toBeNull();
});
test("a character from before moves into the profile, from the device or from the sign-in data", async () => {
  const d = device(); d.store.set("bs:avatar", JSON.stringify({ value: OWL, at: "2026-12-26T00:00:00.000Z", owner: null })); (await open(d)).openPrefs(user()); await rest(); expect(row).toMatchObject({ avatar_id: "owl", avatar_updated_at: "2026-12-26T00:00:00.000Z" });
  row = { avatar_id: null, avatar_accessories: null, avatar_updated_at: null }; const b = await open(device()); b.openPrefs(user({ avatar: DOG, avatar_at: "2026-12-27T00:00:00.000Z" })); await rest(); expect(row.avatar_id).toBe("shihtzu"); expect(b.avatarNow()).toEqual(look(DOG));
});
test("before the database update the sign-in data still carries it, and it moves over afterwards", async () => {
  older = true; const d = device(); const a = await open(d); a.openPrefs(user()); await rest(); a.saveAvatar(look(DOG)); await rest(); expect(meta.at(-1)).toMatchObject({ data: { avatar: DOG } }); older = false; await a.syncLook(); expect(row.avatar_id).toBe("shihtzu"); expect(a.lookSaved()).toBe(true);
});
test("quick changes are sent one at a time and end on the last one", async () => { const a = await open(device()); a.openPrefs(user()); await rest(); calls = []; for (const v of [WHALE, OWL, WHALE, DOG]) a.saveAvatar(look(v)); await rest(); expect(row.avatar_id).toBe("shihtzu"); expect(calls.length).toBeLessThan(4); expect(a.lookSaved()).toBe(true); });
