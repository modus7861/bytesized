// Keeps the phone app level with the web app. mobile/parity.json pairs every web file with the native files that do the same job,
// and holds a fingerprint of the web file as it was when somebody last checked the pair. A web change with no native answer fails CI.
//   npm run parity                                   lists what has drifted
//   npm run parity:accept -- src/pages/Home.tsx      after changing the native side to match
//   npm run parity:accept -- src/pages/Home.tsx --note "Only a browser fix"      when the native side needs nothing
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)); const MAP = "mobile/parity.json";
const read = f => readFileSync(root + f, "utf8"); const squash = s => s.replace(/\s+/g, " ").trim();
const print = files => createHash("sha256").update(files.map(f => squash(read(f))).join("\n")).digest("hex").slice(0, 16);
const files = dir => readdirSync(root + dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));
export const loadMap = () => JSON.parse(read(MAP));
/** Everything a learner can meet on the web, and the files that draw it. */
export const webFiles = () => [...files("src").filter(f => /\.(tsx?|css)$/.test(f) && !f.endsWith(".d.ts")), "tailwind.config.js"].sort();

/** Web files that are new, gone, changed since they were last matched, or matched to something that no longer exists. */
export function drift(map = loadMap(), now = webFiles(), hash = f => print([f])) {
  const out = [];
  for (const f of now) { const pair = map[f];
    if (!pair) { out.push(`${f} is new. Port it, then add it to ${MAP} with the native files that match it.`); continue; }
    if (!pair.native.length && !pair.note) out.push(`${f} has no native match and no note that says why.`);
    for (const n of pair.native) if (!existsSync(root + n)) out.push(`${f} is matched to ${n}, which does not exist.`);
    if (pair.web !== hash(f)) out.push(`${f} changed. Bring ${pair.native.join(", ") || "the phone app"} level with it, then run: npm run parity:accept -- ${f}`); }
  for (const f of Object.keys(map)) if (!now.includes(f)) out.push(`${f} is gone from the web app. Remove it from ${MAP}, and its native match if nothing else needs it.`);
  return out;
}

/** The addresses each app answers. A page added to one and not to the other is a gap. */
export const webRoutes = (app = read("src/App.tsx")) => [...app.matchAll(/<Route path="([^"*]+)"/g)].map(m => m[1]).sort();
export const nativeRoutes = () => files("mobile/src/app").filter(f => /\.tsx$/.test(f) && !/\/[_+][^/]*$/.test(f)).map(f => "/" + f.slice("mobile/src/app/".length, -4).split("/").filter(p => !/^\(.*\)$/.test(p) && p !== "index").map(p => p.replace(/^\[(.+)\]$/, ":$1")).join("/")).sort();
/** Pages only the phone app has: downloads, and the Admin Console. */
export const ONLY_NATIVE = ["/downloads", "/console", "/console/:id"];
export const routeGaps = (web = webRoutes(), native = nativeRoutes()) => [...web.filter(r => !native.includes(r)).map(r => `${r} opens on the web and not in the phone app.`), ...native.filter(r => !web.includes(r) && !ONLY_NATIVE.includes(r)).map(r => `${r} opens in the phone app and not on the web.`)];

function accept(args) {
  const map = loadMap(); const i = args.indexOf("--note"); const note = i >= 0 ? args[i + 1] : undefined; if (i >= 0) args = args.slice(0, i).concat(args.slice(i + 2)); if (i >= 0 && !note) throw new Error("--note needs a reason");
  if (!args.length) throw new Error("Name the web files you matched, such as src/pages/Home.tsx");
  for (const f of args) { const pair = map[f]; if (!pair) throw new Error(`${f} is not in ${MAP}. Add it with its native files first: "${f}": { "native": ["mobile/src/..."] }`);
    const phone = pair.native.length ? print(pair.native) : ""; const fresh = !pair.web;
    if (!fresh && pair.web !== print([f]) && phone === pair.phone && !note) throw new Error(`${f} changed and ${pair.native.join(", ") || "nothing native"} did not. Change the native side, or say why it needs nothing with --note.`);
    map[f] = { native: pair.native, ...(note ?? pair.note ? { note: note ?? pair.note } : {}), web: print([f]), ...(phone ? { phone } : {}) }; console.log(`${f} is matched`); }
  writeFileSync(root + MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + "\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, ...rest] = process.argv.slice(2);
  try { if (what === "accept") accept(rest); else { const bad = [...drift(), ...routeGaps()]; if (bad.length) { console.error(`The web app has moved ahead of the phone app:\n- ${bad.join("\n- ")}`); for (const b of bad) if (process.env.GITHUB_ACTIONS) console.log(`::error title=Phone app is behind::${b}`); process.exit(1); } console.log(`The phone app matches all ${webFiles().length} web files and ${webRoutes().length} addresses.`); } }
  catch (e) { console.error(e.message); process.exit(1); }
}
