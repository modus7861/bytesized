export type Cert = "CC" | "SEC+" | "CYSA+" | "PT+";
type Base = { prompt: string; misconception_tag: string; explanation: string; refs?: string[] };
export type LogP = Base & { lines: string[]; answers: number[] };
export type CommandP = Base & { tokens: string[]; answer: string[]; alternatives?: string[][] };
export type PolicyP = Base & { options: string[]; answer: number };
type Common = { id: string; slug: string; cert_code: Cert; title: string; status: string; reviewed_by?: string | null; reviewed_at?: string | null; version?: number };
export type ScenarioRow = Common & ({ kind: "log"; payload: LogP } | { kind: "command"; payload: CommandP } | { kind: "policy"; payload: PolicyP });

/** One row per attempt. The learner's own rating is stored beside the interaction data, so the two can be compared. */
export type AttemptEvent = {
  id: string; cert_code: string; slug: string; kind: string; misconception_tag: string; mode: string;
  correct: boolean; confidence: number; duration_ms: number; interactions: number; was_offline: boolean;
  started_at: string; finished_at: string; app_version: string;
  perceived_difficulty?: number | null; perceived_clarity?: number | null; comment?: string | null;
};
export type Note = { cert_code: string; body: string; updated_at: string };
