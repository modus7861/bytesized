import type { Cert } from "./types";

/** Official exam pointers. Authored as Markdown in content/official-pointers, readable from JSON too. No browser APIs, so a mobile app can use it. */
export type Objective = { id: string; title: string; terms: string[] };
export type Domain = { id: string; name: string; weight: number; practice: string[]; objectives: Objective[] };
export type Pointers = {
  cert: Cert; name: string; exam: string; version: string; source: string; link: string; notice?: string;
  length: string; questions: string; passing: string; experience: string; scope: string; formats: string[]; cadence: string; domains: Domain[];
};
export type Parsed = { ok: true; value: Pointers } | { ok: false; errors: string[] };

const CERTS: readonly string[] = ["CC", "SEC+", "CYSA+", "PT+"];
const NEEDED = ["exam", "version", "source", "link", "length", "questions", "passing", "experience", "scope", "cadence"] as const;
const list = (v: string, by: RegExp) => v.split(by).map(x => x.trim()).filter(Boolean);

function check(raw: any, errors: string[] = []): Parsed {
  const str = (v: unknown) => typeof v === "string" && v.trim().length > 0; const p = raw ?? {};
  if (!CERTS.includes(p.cert)) errors.push(`code must be one of ${CERTS.join(", ")}`);
  if (!str(p.name)) errors.push("The exam name is missing");
  for (const k of NEEDED) if (!str(p[k])) errors.push(`${k} is missing`);
  if (str(p.link) && !/^https:\/\//.test(p.link)) errors.push("link must start with https://");
  if (!Array.isArray(p.formats) || !p.formats.length || !p.formats.every(str)) errors.push("formats is missing");
  const domains = Array.isArray(p.domains) ? p.domains : []; if (!domains.length) errors.push("No domains found");
  for (const d of domains) {
    if (!str(d?.name) || !str(d?.id)) { errors.push("A domain has no number or name"); continue; }
    if (typeof d.weight !== "number" || !(d.weight > 0)) errors.push(`${d.name}: weight is missing`);
    if (!Array.isArray(d.objectives) || !d.objectives.length) errors.push(`${d.name}: no objectives`);
    else if (!d.objectives.every((o: any) => str(o?.id) && str(o?.title) && Array.isArray(o.terms) && o.terms.every(str))) errors.push(`${d.name}: an objective cannot be read`);
    if (!Array.isArray(d.practice) || !d.practice.every(str)) errors.push(`${d.name}: practice must be a list of tags`);
  }
  const total = domains.reduce((n: number, d: any) => n + (Number(d?.weight) || 0), 0);
  if (domains.length && Math.abs(total - 100) > 0.5) errors.push(`Domain weights add up to ${Math.round(total * 10) / 10}%, not 100%`);
  return errors.length ? { ok: false, errors } : { ok: true, value: p as Pointers };
}

export function parsePointers(text: string): Parsed {
  if (/^\s*\{/.test(text)) { try { const j = JSON.parse(text); return check({ ...j, cert: j.cert ?? j.code, domains: j.domains?.map?.((d: any) => ({ practice: [], ...d })) }); } catch (e) { return { ok: false, errors: [`Invalid JSON: ${(e as Error).message}`] }; } }
  const p: any = { domains: [], formats: [] }; const errors: string[] = []; let d: any = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const l = raw.trim(); if (!l) return; let m: RegExpMatchArray | null;
    if ((m = l.match(/^## (\S+) (.+?) \| ([\d.]+)%$/))) p.domains.push(d = { id: m[1], name: m[2], weight: Number(m[3]), practice: [], objectives: [] });
    else if ((m = l.match(/^# (.+)$/))) p.name = m[1];
    else if (d && (m = l.match(/^- (\S+) ([^|]+?)(?: \| (.+))?$/))) d.objectives.push({ id: m[1], title: m[2], terms: list(m[3] ?? "", /,/) });
    else if (d && (m = l.match(/^practice: (.+)$/))) d.practice = list(m[1], /,/);
    else if (!d && (m = l.match(/^([a-z]+): (.+)$/))) { if (m[1] === "code") p.cert = m[2]; else if (m[1] === "formats") p.formats = list(m[2], /;/); else p[m[1]] = m[2]; }
    else errors.push(`Line ${i + 1} cannot be read: ${l.slice(0, 60)}`);
  });
  return check(p, errors);
}
export function toMarkdown(p: Pointers): string {
  const facts = ["exam", "version", "source", "link", "notice", "length", "questions", "passing", "experience", "scope"] as const;
  return [`# ${p.name}`, `code: ${p.cert}`, ...facts.filter(k => p[k]).map(k => `${k}: ${p[k]}`), `formats: ${p.formats.join("; ")}`, `cadence: ${p.cadence}`,
    ...p.domains.flatMap(d => ["", `## ${d.id} ${d.name} | ${d.weight}%`, ...(d.practice.length ? [`practice: ${d.practice.join(", ")}`] : []), ...d.objectives.map(o => `- ${o.id} ${o.title}${o.terms.length ? ` | ${o.terms.join(", ")}` : ""}`)])].join("\n") + "\n";
}
