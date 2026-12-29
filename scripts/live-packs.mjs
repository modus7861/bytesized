// Checks that a deployed site serves exactly the offline packs this commit makes, so a phone is never told about files it cannot get or trust.
//   npm run packs:live -- https://bytesized-alpha.vercel.app
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const at = p => fileURLToPath(new URL(p, import.meta.url)); const site = (process.argv[2] ?? "https://bytesized-alpha.vercel.app").replace(/\/+$/, "");
const { module } = await runnerImport(at("./packs.ts"), { configFile: false, logLevel: "error" }); const { manifest } = module.packFiles(JSON.parse(readFileSync(at("../package.json"), "utf8")).version);
const get = async f => { for (let n = 0; ; n++) { try { const r = await fetch(`${site}/packs/${f}`, { redirect: "error" }); if (r.ok) return await r.text(); throw new Error(`${r.status}`); } catch (e) { if (n === 3) throw new Error(`${site}/packs/${f} did not load: ${e.message}`); await new Promise(ok => setTimeout(ok, 2000 * 2 ** n)); } } };
const fail = t => { console.error(t); if (process.env.GITHUB_ACTIONS) console.log(`::error title=Offline packs::${t}`); process.exit(1); };
try {
  const text = await get("manifest.json"); let live; try { live = JSON.parse(text); } catch { fail(`${site} answers with something that is not a pack manifest. The deployed web app has no offline packs yet.`); }
  if (live.schema !== manifest.schema) fail(`The site's packs use format ${live.schema} and this commit reads format ${manifest.schema}`);
  if (live.version !== manifest.version) fail(`The site serves packs ${live.version} and this commit makes ${manifest.version}. The deployment is from another commit.`);
  const files = live.tracks.flatMap(t => [t.library, t.activities[0], t.activities.at(-1)]); // every exam's library, and its first and last level
  const bad = (await Promise.all(files.map(async f => createHash("sha256").update(await get(f.file)).digest("hex") === f.sha256 ? null : f.file))).filter(Boolean); if (bad.length) fail(`These files do not match their checksum: ${bad.join(", ")}`);
  console.log(`${site} serves packs ${live.version}. ${files.length} files match their checksums.`);
} catch (e) { fail(e.message); }
