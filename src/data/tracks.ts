import type { ScenarioRow } from "../../shared/types";

export const TRACKS = [
  { code: "CC", name: "ISC2 Certified in Cybersecurity", blurb: "Access control, incident response and security principles." },
  { code: "SEC+", name: "CompTIA Security+ SY0-701", blurb: "Threats, controls, architecture and operations." },
  { code: "CYSA+", name: "CompTIA CySA+", blurb: "Log triage, detection and analysis." },
  { code: "PT+", name: "CompTIA PenTest+", blurb: "Recon and testing inside the rules of engagement." },
] as const;

export const KIND: Record<ScenarioRow["kind"], { label: string; hint: string }> = {
  log: { label: "Read a log", hint: "Tap every line that is evidence." },
  command: { label: "Build a command", hint: "Tap or drag the parts into order." },
  policy: { label: "Make a call", hint: "Pick the best response." },
};

const TAGS: Record<string, string> = {
  "auth-log-reading": "reading login logs", "authn-controls": "sign-in controls", beaconing: "spotting beacons", "capture-filters": "capture filters",
  "cia-triad": "the CIA triad", "cli-triage": "command-line triage", "credential-compromise": "compromised accounts", "data-handling-roe": "handling client data",
  "recon-flags": "scan options", "scope-roe": "scope and rules of engagement", "physical-access": "physical access", "triage-prioritization": "alert priorities",
};
/** A weak spot in words. New tags from the Content Studio read well enough without an entry here. */
export const tagLabel = (tag: string) => TAGS[tag] ?? tag.replaceAll("-", " ");
