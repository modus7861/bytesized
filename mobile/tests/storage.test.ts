import { beforeEach, describe, expect, it } from "vitest";
import { openDB } from "idb";
import { wipeDisk } from "./stand-ins/engine";

/** The calls packages/shared makes, held to IndexedDB's rules. */
const open = (version = 1) => openDB<any>("t", version, { upgrade(d, old) { if (old < 1) { d.createObjectStore("rows", { keyPath: "id" }); d.createObjectStore("line", { autoIncrement: true }); d.createObjectStore("meta"); } if (old < 2 && version > 1) d.createObjectStore("later", { keyPath: "id" }); } });
describe("storage on SQLite", () => {
  beforeEach(wipeDisk);
  it("keeps rows by their own key, by a given key and by a counted one", async () => {
    const d = await open(); await d.put("rows", { id: "b", n: 1 }); await d.put("rows", { id: "a", n: 2 }); await d.put("rows", { id: "b", n: 3 }); await d.put("meta", ["x"], "k");
    expect(await d.getAll("rows")).toEqual([{ id: "a", n: 2 }, { id: "b", n: 3 }]); expect(await d.get("meta", "k")).toEqual(["x"]); expect(await d.get("rows", "zz")).toBeUndefined();
    const one = await d.add("line", { t: 1 }), two = await d.add("line", { t: 2 }); expect(two).toBeGreaterThan(one as number); await d.delete("line", one as number); expect(await d.getAllKeys("line")).toEqual([two]); expect(await d.add("line", { t: 3 })).toBeGreaterThan(two as number); await expect(d.add("rows", { id: "a" })).rejects.toThrow();
  });
  it("walks a store with a cursor and deletes on the way", async () => {
    const d = await open(); for (const t of [1, 2, 3, 4]) await d.add("line", { t }); const tx = d.transaction("line", "readwrite");
    for (let c = await tx.store.openCursor(); c; c = await c.continue()) if (c.value.t % 2) await c.delete(); await tx.store.add({ t: 9 }); await tx.done; expect((await d.getAll("line")).map((x: any) => x.t)).toEqual([2, 4, 9]);
  });
  it("undoes all of a transaction when one step fails", async () => {
    const d = await open(); await d.put("rows", { id: "a", n: 1 }); const tx = d.transaction(["rows", "meta"], "readwrite");
    await expect(Promise.all([tx.objectStore("rows").put({ id: "a", n: 2 }), tx.objectStore("meta").put(1, "m"), tx.objectStore("rows").add({ id: "a" }), tx.done])).rejects.toThrow(); await tx.done.catch(() => {}); expect(await d.get("rows", "a")).toEqual({ id: "a", n: 1 }); expect(await d.get("meta", "m")).toBeUndefined();
  });
  it("runs transactions one after another, so two read-then-write steps cannot lose one", async () => {
    const d = await open(); await d.put("meta", 0, "n"); await Promise.all(Array.from({ length: 20 }, async () => { const tx = d.transaction("meta", "readwrite"); const n = await tx.store.get("n"); await tx.store.put(n + 1, "n"); await tx.done; })); expect(await d.get("meta", "n")).toBe(20);
  });
  it("upgrades without losing anything", async () => { const d = await open(); await d.put("rows", { id: "a" }); d.close(); const e = await open(2); expect(await e.getAll("rows")).toEqual([{ id: "a" }]); await e.put("later", { id: "x" }); expect(await e.getAllKeys("later")).toEqual(["x"]); });
});
