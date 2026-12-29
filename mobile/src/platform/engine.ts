import { openDatabaseSync } from "expo-sqlite";

/** The little of SQLite that the storage layer needs. Tests bring Node's own SQLite in its place. */
export type Value = string | number | null;
export interface Engine { exec(sql: string): void; run(sql: string, values?: Value[]): number; all<T>(sql: string, values?: Value[]): T[]; close(): void }
export function openEngine(name: string): Engine {
  const db = openDatabaseSync(`${name}.db`);
  return { exec: sql => db.execSync(sql), run: (sql, values = []) => db.runSync(sql, values).lastInsertRowId, all: <T,>(sql: string, values: Value[] = []) => db.getAllSync<T>(sql, values), close: () => db.closeSync() };
}
