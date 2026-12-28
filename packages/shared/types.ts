import type { ReviewerId, VendorTrack } from "./vendor";
export type Cert = "CC" | "SEC+" | "CYSA+" | "PT+";
export const KINDS = ["policy", "log", "command", "match", "map", "truth", "sequence", "fill"] as const;
export type Kind = (typeof KINDS)[number];
type Base = { prompt: string; misconception_tag: string; explanation: string; refs?: string[]; at?: string[]; entries?: string[]; /** Difficulty set by a reviewer: 1 easy, 2 average, 3 hard. */ level?: 1 | 2 | 3; /** Reviewer sections it is based on, such as "cc 1.1". */ src?: string[]; /** The one exam and the one reviewer this item belongs to. */ vendor_track?: VendorTrack; reviewer_source_id?: ReviewerId; /** The question is about a situation, so it counts toward transfer and not plain recall. */ scene?: boolean };
/** `why` holds one reason per line, evidence or not. */
export type LogP = Base & { lines: string[]; answers: number[]; why?: string[] };
export type CommandP = Base & { tokens: string[]; answer: string[]; alternatives?: string[][]; /** "any": the parts count in any order. "rest": the first part stays first and the others may follow in any order. */ order?: "any" | "rest"; /** Why each spare part does not belong, by part. */ why?: Record<string, string> };
/** `answers` makes it a multi-select. `why` holds one reason per option, right or wrong. */
export type PolicyP = Base & { options: string[]; answer: number; answers?: number[]; why?: string[] };
export type MatchP = Base & { pairs: [string, string][] };
/** One clue, a situation or a definition, and the options it could belong to. */
export type MapP = Base & { clue: string; from: "situation" | "definition"; options: string[]; answer: number; why?: string[] };
export type TruthP = Base & { claim: string; answer: boolean };
/** Steps are stored in the right order. */
export type SequenceP = Base & { steps: string[] };
/** `___` in the text marks the blank. */
export type FillP = Base & { text: string; accept: string[]; hint?: string; /** Other terms spelled almost the same, which a spelling slip must never be taken for. */ not?: string[] };
export type Payloads = { policy: PolicyP; log: LogP; command: CommandP; match: MatchP; map: MapP; truth: TruthP; sequence: SequenceP; fill: FillP };
type Common = { id: string; slug: string; cert_code: Cert; title: string; status: string; reviewed_by?: string | null; reviewed_at?: string | null; version?: number };
export type ScenarioRow = { [K in Kind]: Common & { kind: K; payload: Payloads[K] } }[Kind];

/** One row per attempt. The learner's own rating is stored beside the interaction data, so the two can be compared. */
export type AttemptEvent = {
  id: string; cert_code: string; slug: string; kind: string; misconception_tag: string; mode: string;
  correct: boolean; confidence: number; duration_ms: number; interactions: number; was_offline: boolean;
  started_at: string; finished_at: string; app_version: string;
  perceived_difficulty?: number | null; perceived_clarity?: number | null; comment?: string | null;
};
export type Note = { cert_code: string; body: string; updated_at: string };
