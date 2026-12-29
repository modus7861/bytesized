import type { Cert } from "./types";

/**
 * Hard walls between the four exams. Every term, lesson and question belongs to one vendor track and rests on one reviewer of that track.
 * Nothing here is shared: the same idea in two exams is two items, each written from its own reviewer.
 */
export const VENDOR_TRACKS = ["isc2_cc", "security_plus", "cysa_plus", "pentest_plus"] as const;
export type VendorTrack = (typeof VENDOR_TRACKS)[number];
export const CERTS: Cert[] = ["CC", "SEC+", "CYSA+", "PT+"];
export const TRACK_OF: Record<Cert, VendorTrack> = { CC: "isc2_cc", "SEC+": "security_plus", "CYSA+": "cysa_plus", "PT+": "pentest_plus" };
export const CERT_OF = Object.fromEntries(CERTS.map(c => [TRACK_OF[c], c])) as Record<VendorTrack, Cert>;
export const LETTER: Record<string, Cert> = { C: "CC", S: "SEC+", Y: "CYSA+", P: "PT+" };
/** The study documents. Each one serves a single track. The documents themselves stay out of the app. */
export const REVIEWERS = {
  cc: { track: "isc2_cc", label: "ISC2 CC reviewer" }, secplus: { track: "security_plus", label: "Security+ reviewer" }, cysa: { track: "cysa_plus", label: "CySA+ reviewer" },
  pentest: { track: "pentest_plus", label: "PenTest+ reviewer" }, rc: { track: "pentest_plus", label: "PenTest+ RC reviewer" },
} as const satisfies Record<string, { track: VendorTrack; label: string }>;
export type ReviewerId = keyof typeof REVIEWERS;
export const isReviewer = (id: unknown): id is ReviewerId => typeof id === "string" && Object.hasOwn(REVIEWERS, id);
/** Every item carries these two tags. */
export type Tagged = { vendor_track: VendorTrack; reviewer_source_id: ReviewerId };

const SRC = /^([a-z]+) (\d+\.\d+|A)$/;
export const reviewerOf = (src: string): ReviewerId | null => { const id = src.match(SRC)?.[1]; return isReviewer(id) ? id : null; };
export const sourceLabel = (s: string) => { const m = s.match(SRC); return m && isReviewer(m[1]) ? `${REVIEWERS[m[1]].label}, ${m[2] === "A" ? "appendix" : m[2]}` : s; };

/** Names that only one vendor's material may use. */
const NAMES: [VendorTrack, RegExp][] = [["isc2_cc", /\bISC2 CC\b|\bCC reviewer\b|\bISC2 uses\b/i], ["security_plus", /\bSecurity\+|\bSY0-\d/i], ["cysa_plus", /\bCySA\+|\bCS0-\d/i], ["pentest_plus", /\bPenTest\+|\bPT0-\d/i]];
export type Sealable = Partial<Tagged> & { at?: string[]; src?: string[] };
/** Why an item may not be used on a track, in words a reviewer can act on. Empty means it is clean. */
export function breaches(track: VendorTrack, x: Sealable, text = ""): string[] {
  const out: string[] = []; const letter = Object.keys(LETTER).find(l => TRACK_OF[LETTER[l]] === track)!; const src = x.src ?? [];
  if (x.vendor_track !== track) out.push("It is tagged for another exam, or has no exam tag");
  if (!x.at?.length || !x.at.every(a => a[0] === letter)) out.push("It lists objectives of another exam, or none");
  if (!isReviewer(x.reviewer_source_id)) out.push("It names no reviewer"); else if (REVIEWERS[x.reviewer_source_id].track !== track) out.push("Its reviewer belongs to another exam");
  if (!src.length || !src.every(s => { const r = reviewerOf(s); return r && REVIEWERS[r].track === track; })) out.push("It cites another exam's reviewer, or no section at all");
  else if (reviewerOf(src[0]) !== x.reviewer_source_id) out.push("Its reviewer tag does not match the section it cites");
  for (const [t, name] of NAMES) if (t !== track && name.test(text)) out.push("Its text names another exam");
  return out;
}
/** The tags for an item, read from what it cites. */
export const tagsFor = (cert: Cert, src: string[] | undefined): Tagged => ({ vendor_track: TRACK_OF[cert], reviewer_source_id: reviewerOf(src?.[0] ?? "") as ReviewerId });
export type Quarantined = { track: VendorTrack; kind: "term" | "lesson" | "question"; id: string; reasons: string[] };
