import type { Cert, Kind } from "../types";
import type { IconName } from "../art/icons";

export const TRACKS: { code: Cert; name: string; blurb: string }[] = [
  { code: "CC", name: "ISC2 CC", blurb: "The entry point: core ideas, access, networks and response." },
  { code: "SEC+", name: "CompTIA Security+", blurb: "Threats, architecture, operations and program management." },
  { code: "CYSA+", name: "CySA+", blurb: "Read logs, rank findings, respond and report." },
  { code: "PT+", name: "PenTest+", blurb: "Scope, recon, attack and write it up, all with permission." },
];
/** How many levels each path has, for the console, which opens no study material. tests/campaign.test.ts compares it with the real campaigns. */
export const LEVELS: Record<Cert, number> = { CC: 60, "SEC+": 90, "CYSA+": 60, "PT+": 85 };
export const nameOf = (c: Cert) => TRACKS.find(t => t.code === c)!.name;

export const KIND: Record<Kind, { label: string; hint: string; icon: IconName }> = {
  policy: { label: "Make the call", hint: "Pick the best answer.", icon: "call" }, log: { label: "Mark the evidence", hint: "Tap every line that is evidence.", icon: "log" },
  command: { label: "Build it", hint: "Tap or drag the parts into order.", icon: "build" }, match: { label: "Match the pairs", hint: "Give every row its term.", icon: "match" },
  map: { label: "Situation and definition", hint: "Pick the one that fits.", icon: "map" }, truth: { label: "Myth or reality", hint: "Decide if the claim holds.", icon: "truth" },
  sequence: { label: "Put it in order", hint: "Move the steps into the right order.", icon: "sequence" }, fill: { label: "Fill in the value", hint: "Type the missing value.", icon: "fill" },
};
export const ENTRY_KIND = { concept: "Idea", attack: "Attack", control: "Control", protocol: "Port or protocol", tool: "Tool", process: "Process", framework: "Framework" } as const;
