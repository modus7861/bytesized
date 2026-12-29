import type { Avatar } from "./avatar";
import type { Cert } from "./types";

/** Community rules shared by every client. The database enforces the same ones in 0008_social.sql. */
export const PHRASES = { sharp: "Stay sharp", checkpoint: "Checkpoint cleared!", log: "Clean log catch", steady: "Steady wins it", comeback: "Good to see you back", streak: "Nice study streak" } as const;
export type Phrase = keyof typeof PHRASES;
export type Row = { place?: number | null; display_name: string | null; avatar_config: string | null; track_id: Cert; xp_or_mastery_score: number; levels_cleared: number; checkpoints_passed: number; updated_at: string | null; is_me: boolean };
export type Metric = "answers" | "levels" | "days";
export type Quest = { track_id: Cert | null; metric: Metric; goal: number; progress: number; learners: number; mine: number; completed: boolean; ends_on: string };
export type Card = { handle: string; avatar: string; show: boolean; cheers: boolean; code: string; hidden: boolean };
export type Cheer = { from: string; avatar: string; phrase: Phrase; on: string; seen: boolean };
export type Squad = { card: Card | null; finished: number; sent: string[]; pinned: string[]; cheers: Cheer[] };

const HANDLE = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
/** What a finished activity earns, by the same rules as squad_scores() on the server: `before` is how many answers were already right today, by UTC. */
export function earnedXp(r: { right: number; before: number; level: number; /** Passed for the first time. */ first: boolean }): number {
  const cap = (n: number) => Math.min(40, n); return (cap(r.before + r.right) - cap(r.before)) * 10 + (!r.before && r.right ? 40 : 0) + (r.first ? (r.level % 5 ? 50 : 100) : 0);
}
export const handleProblem = (h: string): string | null => HANDLE.test(h.trim()) ? null : "Use 3 to 20 letters, numbers or underscores, starting with a letter.";
/** What to say when the server refuses. */
export const CARD_SAID: Record<string, string> = { format: "Use 3 to 20 letters, numbers or underscores, starting with a letter.", reserved: "That handle is not available. Try another one.", private: "That matches your email address. Pick a handle that does not give it away.", taken: "Someone already uses that handle. Try another one." };
export const PIN_SAID: Record<string, string> = { ok: "Added to your study circle.", not_found: "No match. Check the handle or code. Learners who are off the board can only be added with their invite code.", self: "That is you.", full: "Your study circle is full at 30 people." };
export const CHEER_SAID: Record<string, string> = { ok: "Cheer sent.", already: "You already cheered them today.", limit: "That is 20 cheers today. More tomorrow.", off: "They are not taking cheers right now.", not_found: "They have left the board.", no_card: "Pick a handle first." };

const FIRST = ["Patched", "Hashed", "Salted", "Quiet", "Signed", "Rapid", "Layered", "Curious", "Steady", "Cached", "Nested", "Brisk"], SECOND = ["Otter", "Falcon", "Gecko", "Kernel", "Packet", "Heron", "Beacon", "Lynx", "Cipher", "Router", "Marten", "Socket"];
/** Random on purpose. A handle is never built from a name or an email address. */
export const suggestHandle = (r = Math.random) => FIRST[Math.floor(r() * FIRST.length)] + SECOND[Math.floor(r() * SECOND.length)] + String(10 + Math.floor(r() * 90));

/** Finished quests needed for each character frame. */
export const FRAME_AT: Record<Exclude<NonNullable<Avatar["frame"]>, "none">, number> = { ring: 1, circuit: 3, crest: 6, aurora: 10 };
export const frameOpen = (f: Avatar["frame"], finished: number) => !f || f === "none" || finished >= FRAME_AT[f];

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const WHO: Record<Cert | "*", string> = { "*": "Everyone", CC: "ISC2 CC starters", "SEC+": "CompTIA Security+ defenders", "CYSA+": "CySA+ analysts", "PT+": "PenTest+ testers" };
export const amount = (m: Metric, n: number) => m === "answers" ? plural(n, "right answer") : m === "levels" ? plural(n, "level") : plural(n, "study day");
export const questTitle = (q: Pick<Quest, "track_id" | "metric" | "goal">) => `${WHO[q.track_id ?? "*"]}: ${q.metric === "answers" ? "get" : q.metric === "levels" ? "clear" : "log"} ${amount(q.metric, q.goal)} this week`;
export const daysLeft = (ends: string, now = Date.now()) => Math.max(0, Math.ceil((Date.parse(`${ends}T00:00:00Z`) - now) / 864e5));
