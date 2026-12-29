// Writes src/moves.css from packages/shared/art/moves.ts, so both apps dance the same steps. Run with: npm run moves
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const at = p => fileURLToPath(new URL(`../${p}`, import.meta.url)); const { module } = await runnerImport(at("packages/shared/art/moves.ts"), { configFile: false, logLevel: "error" });
writeFileSync(at("src/moves.css"), module.movesCss()); console.log("src/moves.css written");
