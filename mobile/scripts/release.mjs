// Brings phones level with the web release that was just deployed. .github/workflows/mobile-release.yml runs it after every check has passed.
//   node scripts/release.mjs production|preview
// The runtime version is a fingerprint of the native side. If no installed app has it yet, a new build starts first. Everything else goes out as an update.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const EAS = "eas-cli@28.5.0"; const channel = process.argv[2]; if (!["production", "preview"].includes(channel)) throw new Error("Say which channel: production or preview");
const platforms = (process.env.MOBILE_PLATFORMS || "android").split(/[\s,]+/).filter(Boolean); for (const p of platforms) if (!["android", "ios"].includes(p)) throw new Error(`MOBILE_PLATFORMS holds "${p}". It can hold android and ios.`);
const run = (args, json) => { const out = execFileSync("npx", ["--yes", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 28 }); if (!json) return out.trim(); const from = out.search(/^[[{]/m); if (from < 0) throw new Error(`No answer from ${args.join(" ")}`); return JSON.parse(out.slice(from)); };
const eas = (...args) => run([EAS, ...args, "--json", "--non-interactive"], true);
const say = t => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${t}\n`); };

const message = (process.env.RELEASE_MESSAGE || "Level with the web app").slice(0, 200); const LIVE = ["new", "in-queue", "in-progress", "finished"];
for (const platform of platforms) {
  const { runtimeVersion } = run(["expo-updates", "runtimeversion:resolve", "--platform", platform], true); if (!runtimeVersion) throw new Error(`No runtime version for ${platform}`);
  const builds = eas("build:list", "--platform", platform, "--build-profile", channel, "--runtime-version", runtimeVersion, "--limit", "20").filter(b => LIVE.includes(String(b.status).toLowerCase().replace(/_/g, "-")));
  if (builds.length) say(`${platform}: the native side is unchanged, so the ${channel} app takes an update`);
  else { const started = eas("build", "--platform", platform, "--profile", channel, "--message", message, "--no-wait"); say(`${platform}: the native side changed, so a new ${channel} build started: ${[started].flat().map(b => b.id).join(", ")}`); }
  eas("update", "--branch", channel, "--environment", channel, "--platform", platform, "--message", message); say(`${platform}: update published to ${channel} for runtime ${runtimeVersion.slice(0, 12)}`);
}
