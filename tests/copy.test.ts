import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { make } from "../packages/shared/compose";
import { label, midTerm } from "../packages/shared/text";
import { CERTS, libs, outline } from "./lib";

// The house style for words. docs/design-system.md explains it.
const NAMES = ["ByteSized", "ISC2", "CompTIA", "CySA+", "PenTest+", "NIST", "OWASP", "MITRE", "ATT&CK", "SIEM", "RBAC", "TLS", "DNS", "HTTP", "HTTPS", "SQLi", "XSS", "PBQ", "MFA", "IAM", "IDS", "IPS", "CVE", "CVSS", "SOAR", "EDR", "XDR", "UEBA", "VPN", "WAF", "DMARC", "DKIM", "PKI", "RADIUS", "LDAP", "SMB", "Nmap", "Wireshark", "PowerShell", "GitHub"];
const right = new Map(NAMES.map(n => [n.toLowerCase(), n]));
/** Things typed exactly: commands, addresses, paths, file names, flags. */
const literal = (w: string) => /[/\\@=_:]|\.[a-z0-9]|^[-+/.$]|\d\.\d/i.test(w.replace(/[.,:;!?]+$/, ""));
const wrong = (s: string) => s.replace(/\bnmap (?=-)/g, "").split(/[\s()"“”]+/).filter(w => w && !literal(w)).map(w => w.replace(/^['‘]+|[.,:;!?'’]+$/g, "").replace(/['’]s$/, "")).flatMap(w => w.split(/-(?=[A-Za-z])/)).filter(w => { const n = right.get(w.toLowerCase()); return n && n !== w && !/^ids$/i.test(w); });
const TOOLS = /^(theHarvester|tcpdump|sha256sum|grep|axfr)\b/;

const prose: [string, string][] = []; const labels: [string, string][] = [];
for (const e of CERTS.flatMap(c => libs[c].entries)) { labels.push([e.id, e.term]); for (const s of [e.is, e.seen, e.myth, e.truth]) if (typeof s === "string" && s) prose.push([e.id, s]); }
for (const l of CERTS.flatMap(c => libs[c].lessons)) { labels.push([l.title, l.title]); for (const s of [l.model, l.trap, l.example, ...(l.points ?? []), ...l.flow]) if (s) prose.push([l.title, s]); }
for (const q of CERTS.flatMap(c => libs[c].questions)) { labels.push([q.slug, q.title]); for (const s of [q.payload.prompt, q.payload.explanation]) if (s) prose.push([q.slug, s]); }
for (const c of CERTS) { const p = outline(c); labels.push([c, p.name]); prose.push([c, p.scope], [c, p.cadence]); for (const d of p.domains) { labels.push([c, d.name]); for (const o of d.objectives) { labels.push([`${c} ${o.id}`, o.title]); for (const t of o.terms) labels.push([`${c} ${o.id}`, label(t)]); } } }

test("acronyms, certifications and tools keep their official spelling", () => { expect([...prose, ...labels].flatMap(([id, s]) => wrong(s).map(w => `${id}: ${w}`))).toEqual([]); });
test("sentences and labels start with a capital", () => { expect([...prose, ...labels].filter(([, s]) => /^[a-z]/.test(s) && !TOOLS.test(s)).map(([id, s]) => `${id}: ${s.slice(0, 50)}`)).toEqual([]); });
test("nothing shouts", () => { expect([...prose, ...labels].filter(([, s]) => /\b[A-Z]{4,} [A-Z]{4,}\b/.test(s) && !/OWASP MASVS|UNION SELECT/.test(s) && !literal(s)).map(([id, s]) => `${id}: ${s.slice(0, 60)}`)).toEqual([]); });
test("titles use sentence case", () => {
  const proper = /^(Wi-Fi|Windows|Linux|Bash|PowerShell|Python|Code|Ethics|Cybersecurity|Framework|Things|Kill|Chain|Model|Top|Bluetooth|Risk|Management|Controls|Connect|Platform|Module|Policy|Suite|Ripper|Debug|Bridge|Toolkit|NetFlow|Trojan|Certified|Light|Protocol|Pain|Navigator|Privacy|Act)$/;
  expect(labels.filter(([, s]) => s.split(/[\s,?]+/).slice(1).some(w => /^[A-Z][a-z]+$/.test(w) && !proper.test(w))).map(([id, s]) => `${id}: ${s}`)).toEqual([]);
});
test("a term keeps its name in the middle of a sentence", () => {
  expect(["Wireshark", "Cyber Kill Chain", "OpenID Connect", "PowerShell", "SIEM", "Kerberos", "Least privilege", "Evil twin"].map(midTerm)).toEqual(["Wireshark", "Cyber Kill Chain", "OpenID Connect", "PowerShell", "SIEM", "Kerberos", "least privilege", "evil twin"]);
  expect(Object.keys(make).length).toBeGreaterThan(5);
});

// Words the app itself says. Text between tags and in quotes; comments, imports and links are left out.
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : []));
const says = files("src").concat(files("packages/shared"), files("mobile/src")).flatMap(f => { let src = ""; try { src = readFileSync(f, "utf8"); } catch { return []; } const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "").replace(/^import .*$/gm, "");
  return [...code.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g), ...code.matchAll(/"([^"\n]*)"/g), ...code.matchAll(/`([^`]*)`/g)].map(m => [f, m[1].replace(/\$\{[^}]*\}/g, "0")] as const).filter(([, s]) => /[A-Za-z]{2,} [a-zA-Z]{2,}/.test(s) && !/[;=]|=>|\b(px|py|flex|text|border|rounded|bg|size|w|h|mt|grid|space|motion|min|max|btn|card|badge)-|^(M|m)\d/.test(s)); });
test("the app writes its own features one way", () => {
  expect(says.length).toBeGreaterThan(200);
  expect(says.filter(([, s]) => /\b(almanac|checkpoints?|bytesized|Bytesized|content studio|Content studio|retention exam|Retention exam)\b/.test(s)).map(([f, s]) => `${f}: ${s.trim().slice(0, 80)}`)).toEqual([]);
  expect(says.flatMap(([f, s]) => wrong(s).map(w => `${f}: ${w}`))).toEqual([]);
  expect(says.filter(([, s]) => /\b(SEC\+|CYSA\+|PT\+)/.test(s)).map(([f, s]) => `${f}: ${s.trim().slice(0, 80)}`)).toEqual([]);
});
