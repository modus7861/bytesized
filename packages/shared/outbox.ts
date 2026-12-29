// Pure rules for the sync queue, covered by tests/outbox.test.ts.
export type OutboxItem = {
  table: string; op?: "upsert" | "delete"; row: Record<string, unknown>; onConflict: string;
  key?: string; tries?: number; next?: number; dead?: boolean; held?: boolean; error?: string;
};

/** Newer writes for the same record replace older queued ones. user_id is filled in by the server. */
export const outboxKey = (table: string, row: Record<string, unknown>, onConflict: string) =>
  [table, ...onConflict.split(",").filter(c => c !== "user_id").map(c => String(row[c]))].join("|");

/** 2s, 4s, 8s ... capped at five minutes, with up to 25% jitter so devices do not retry in step. */
export const backoffMs = (tries: number, rand = Math.random()) => Math.round(Math.min(300_000, 2000 * 2 ** Math.max(0, tries - 1)) * (1 + rand * 0.25));

export type Failure = "network" | "item" | "permanent";
/**
 * network: stop and retry everything later. permanent: the row can never be accepted, so set it aside.
 * item: this table or row was refused (missing table, missing grant), so retry it later but let the others through.
 */
export function classify(e: { code?: string; status?: number }): Failure {
  if (/^(22|23)/.test(e.code ?? "")) return "permanent";
  if (!e.code || !e.status || e.status === 401 || e.status === 429 || e.status >= 500) return "network";
  return "item";
}
/**
 * The server has not had the update that adds this table or question type yet. The work waits here, quietly, and goes up
 * by itself once it has. It is not an error the learner can do anything about.
 */
export const notReady = (table: string, e: { code?: string }) => ["PGRST205", "42P01"].includes(e.code ?? "") || (["attempt_events", "practice_sessions"].includes(table) && e.code === "23514");
