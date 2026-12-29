import { openEngine, type Engine, type Value } from "./engine";

/**
 * The part of the `idb` library that packages/shared uses, kept in SQLite. The data layer is the web app's own file, so the outbox,
 * drafts and progress behave the same on both. Each store is a table of JSON rows. Every write is on disk before its promise settles.
 */
type Row = { k: Value; v: string }; type Mode = "readonly" | "readwrite"; type Key = string | number;
type Shape = { keyPath: string | null; autoIncrement: boolean };
const quoted = (store: string) => `"s_${store.replace(/[^A-Za-z0-9_]/g, "")}"`;

export function openDB(name: string, version: number, on: { upgrade?(db: SqlDb, old: number): void } = {}): Promise<SqlDb> {
  return Promise.resolve().then(() => {
    const engine = openEngine(name); engine.exec("PRAGMA journal_mode = WAL"); engine.exec("CREATE TABLE IF NOT EXISTS stores (name TEXT PRIMARY KEY, key_path TEXT, auto INTEGER NOT NULL)");
    const db = new SqlDb(engine); const old = engine.all<{ user_version: number }>("PRAGMA user_version")[0].user_version;
    if (old < version) { engine.exec("BEGIN IMMEDIATE"); try { on.upgrade?.(db, old); engine.exec(`PRAGMA user_version = ${version}`); engine.exec("COMMIT"); } catch (e) { engine.exec("ROLLBACK"); throw e; } }
    return db;
  });
}

export class SqlDb {
  shapes = new Map<string, Shape>(); private tail: Promise<void> = Promise.resolve();
  constructor(readonly engine: Engine) { for (const s of engine.all<{ name: string; key_path: string | null; auto: number }>("SELECT * FROM stores")) this.shapes.set(s.name, { keyPath: s.key_path, autoIncrement: !!s.auto }); }
  createObjectStore(name: string, { keyPath = null, autoIncrement = false }: { keyPath?: string | null; autoIncrement?: boolean } = {}) {
    this.engine.exec(`CREATE TABLE ${quoted(name)} (k ${autoIncrement ? "INTEGER PRIMARY KEY AUTOINCREMENT" : "PRIMARY KEY NOT NULL"}, v TEXT NOT NULL)${autoIncrement ? "" : " WITHOUT ROWID"}`);
    this.engine.run("INSERT INTO stores VALUES (?, ?, ?)", [name, keyPath, autoIncrement ? 1 : 0]); this.shapes.set(name, { keyPath, autoIncrement });
  }
  /** One transaction at a time, in the order they were asked for. */
  turn(): Promise<() => void> { let free!: () => void; const before = this.tail; this.tail = new Promise(r => { free = r; }); return before.then(() => free); }
  transaction(names: string | readonly string[], mode: Mode = "readonly") { return new SqlTx(this, typeof names === "string" ? [names] : [...names], mode); }
  private async once<T>(store: string, mode: Mode, run: (s: SqlStore) => Promise<T>): Promise<T> { const tx = this.transaction(store, mode); const [value] = await Promise.all([run(tx.store), tx.done]); return value; }
  get(store: string, k: Key) { return this.once(store, "readonly", s => s.get(k)); }
  getAll(store: string) { return this.once(store, "readonly", s => s.getAll()); }
  getAllKeys(store: string) { return this.once(store, "readonly", s => s.getAllKeys()); }
  put(store: string, v: unknown, k?: Key) { return this.once(store, "readwrite", s => s.put(v, k)); }
  add(store: string, v: unknown, k?: Key) { return this.once(store, "readwrite", s => s.add(v, k)); }
  delete(store: string, k: Key) { return this.once(store, "readwrite", s => s.delete(k)); }
  clear(store: string) { return this.once(store, "readwrite", s => s.clear()); }
  close() { void this.turn().then(free => { this.engine.close(); free(); }); }
}

/** Commits by itself once nothing more is asked of it, as IndexedDB does. If any step fails, none of it is kept. */
class SqlTx {
  private ready: Promise<void>; private free?: () => void; private open = 0; private over = false; private settle!: { ok: () => void; no: (e: unknown) => void }; private finished: Promise<void>;
  constructor(private db: SqlDb, private names: string[], readonly mode: Mode) {
    this.finished = new Promise<void>((ok, no) => { this.settle = { ok, no }; }); this.finished.catch(() => {});
    this.ready = db.turn().then(free => { this.free = free; db.engine.exec(mode === "readwrite" ? "BEGIN IMMEDIATE" : "BEGIN"); }); this.ready.then(() => this.rest(), e => this.end(e)); this.ready.catch(() => {});
  }
  get done() { return this.finished; }
  get store() { return this.objectStore(this.names[0]); }
  objectStore(name: string) { const shape = this.db.shapes.get(name); if (!shape || !this.names.includes(name)) throw new Error(`No store called ${name} here`); return new SqlStore(this, name, shape, this.db.engine); }
  async ask<T>(run: () => T): Promise<T> {
    if (this.over) throw new Error("The transaction has finished"); this.open++;
    try { await this.ready; if (this.over) throw new Error("The transaction has finished"); const value = run(); this.open--; this.rest(); return value; } catch (e) { this.open--; this.end(e); throw e; }
  }
  private rest() { if (!this.open && !this.over) setTimeout(() => { if (!this.open) this.end(); }, 0); }
  private end(problem?: unknown) {
    if (this.over) return; this.over = true;
    try { this.db.engine.exec(problem === undefined ? "COMMIT" : "ROLLBACK"); } catch (e) { problem ??= e; }
    if (problem === undefined) this.settle.ok(); else this.settle.no(problem); this.free?.();
  }
}

export class SqlStore {
  private t: string;
  constructor(private tx: SqlTx, name: string, private shape: Shape, private sql: Engine) { this.t = quoted(name); }
  private keyOf(v: unknown, k?: Key): Value { const key = this.shape.keyPath ? (v as Record<string, Key>)[this.shape.keyPath] : k; if (key === undefined && !this.shape.autoIncrement) throw new Error("A row needs a key"); return key ?? null; }
  private write(verb: string, v: unknown, k?: Key) { if (this.tx.mode !== "readwrite") throw new Error("The transaction only reads"); const key = this.keyOf(v, k); const id = this.sql.run(`${verb} INTO ${this.t} (k, v) VALUES (?, ?)`, [key, JSON.stringify(v ?? null)]); return key ?? id; }
  get(k: Key): Promise<any> { return this.tx.ask(() => { const r = this.sql.all<Row>(`SELECT v FROM ${this.t} WHERE k = ?`, [k])[0]; return r ? JSON.parse(r.v) : undefined; }); }
  getAll(): Promise<any[]> { return this.tx.ask(() => this.sql.all<Row>(`SELECT v FROM ${this.t} ORDER BY k`).map(r => JSON.parse(r.v))); }
  getAllKeys(): Promise<any[]> { return this.tx.ask(() => this.sql.all<Row>(`SELECT k FROM ${this.t} ORDER BY k`).map(r => r.k)); }
  put(v: unknown, k?: Key) { return this.tx.ask(() => this.write("INSERT OR REPLACE", v, k)); }
  add(v: unknown, k?: Key) { return this.tx.ask(() => this.write("INSERT", v, k)); }
  delete(k: Key): Promise<void> { return this.tx.ask(() => { this.sql.run(`DELETE FROM ${this.t} WHERE k = ?`, [k]); }); }
  clear(): Promise<void> { return this.tx.ask(() => { this.sql.run(`DELETE FROM ${this.t}`); }); }
  openCursor(): Promise<SqlCursor | null> { return this.after(null); }
  after(k: Value): Promise<SqlCursor | null> { return this.tx.ask(() => { const r = this.sql.all<Row>(`SELECT k, v FROM ${this.t} ${k === null ? "" : "WHERE k > ?"} ORDER BY k LIMIT 1`, k === null ? [] : [k])[0]; return r ? new SqlCursor(this, r.k as Key, JSON.parse(r.v)) : null; }); }
}
class SqlCursor { constructor(private store: SqlStore, readonly key: Key, readonly value: any) {} delete() { return this.store.delete(this.key); } continue() { return this.store.after(this.key); } }
