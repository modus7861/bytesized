import { DatabaseSync } from "node:sqlite";
import type { Engine, Value } from "../../src/platform/engine";

/** Databases stay in memory by name, so closing and opening one again is what a restart looks like. */
const files = ((globalThis as unknown as { databases?: Map<string, DatabaseSync> }).databases ??= new Map<string, DatabaseSync>());
export const wipeDisk = () => files.clear();
export function openEngine(name: string): Engine {
  const db = files.get(name) ?? new DatabaseSync(":memory:"); files.set(name, db);
  return { exec: sql => db.exec(sql), run: (sql, v = []) => Number(db.prepare(sql).run(...v).lastInsertRowid), all: <T,>(sql: string, v: Value[] = []) => db.prepare(sql).all(...v).map(r => ({ ...(r as object) })) as T[], close: () => {} };
}
