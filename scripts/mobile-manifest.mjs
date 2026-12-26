// Copies the current pack manifest and one whole pack per exam into the phone app, so a fresh install can study before it ever reaches the site.
// The app asks the live site for a newer one as soon as it can. Run with: npm run mobile:manifest
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const at = p => fileURLToPath(new URL(p, import.meta.url));
const { module } = await runnerImport(at("./packs.ts"), { configFile: false, logLevel: "error" });
const m = module.writePacks(at("../mobile/assets"), JSON.parse(readFileSync(at("../package.json"), "utf8")).version, "manifest.json");
const sizes = module.writeShipped(at("../mobile/assets/packs"));
console.log(`mobile/assets/manifest.json is now ${m.version}. In the app: ${sizes.map(([track, bytes]) => `${track} ${Math.round(bytes / 1000)} KB`).join(", ")}`);
