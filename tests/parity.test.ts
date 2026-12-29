import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { CUE_NAMES } from "../packages/shared/art/cues";
import { DARK, LIGHT } from "../packages/shared/copy/tokens";
import { contentProblems, PACK_SCHEMA, readManifest, type Pack } from "../packages/shared/packs";
import { KINDS } from "../packages/shared/types";
import { VENDOR_TRACKS } from "../packages/shared/vendor";
import { drift, loadMap, routeGaps, webFiles, webRoutes } from "../scripts/parity.mjs";

const read = (f: string) => readFileSync(f, "utf8"); const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? files(`${dir}/${f.name}`) : [`${dir}/${f.name}`]));
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "");

test("the phone app answers every web file and every address", () => { expect(drift()).toEqual([]); expect(routeGaps()).toEqual([]); });
test("a web change, a new page or a lost native file is caught", () => {
  const map = loadMap(); const now: string[] = webFiles();
  expect(drift({ ...map, "src/pages/Home.tsx": { ...map["src/pages/Home.tsx"], web: "before" } })).toHaveLength(1);
  expect(drift(map, [...now, "src/pages/New.tsx"], () => "")[now.length]).toContain("is new");
  expect(drift({ ...map, "src/pages/Home.tsx": { ...map["src/pages/Home.tsx"], native: ["mobile/src/pages/Gone.tsx"] } }).join()).toContain("does not exist");
  expect(drift(map, now.filter(f => f !== "src/pages/Home.tsx")).join()).toContain("gone from the web app"); expect(routeGaps([...webRoutes(), "/new"]).join()).toContain("/new");
});
test("both apps use the same colors", () => {
  const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+): (\d+) (\d+) (\d+);/g)].map(m => [m[1], "#" + m.slice(2, 5).map(v => (+v).toString(16).padStart(2, "0")).join("").toUpperCase()]));
  const [dark, light] = read("src/index.css").split(':root[data-theme="light"]').map(tokens); expect(DARK).toEqual(dark); expect(LIGHT).toEqual({ ...dark, ...light });
});
test("the phone app can ask every kind of question and play every sound", () => {
  const drills = read("mobile/src/parts/Drills.tsx"); for (const k of KINDS) expect(drills, k).toContain(`case "${k}":`);
  const sounds = read("mobile/src/platform/sounds.ts"); for (const c of CUE_NAMES) expect(sounds, c).toMatch(new RegExp(`sounds/${c}(-0)?\\.wav`)); for (const [, f] of sounds.matchAll(/(sounds\/[\w-]+\.wav)/g)) expect(existsSync(`mobile/assets/${f}`), f).toBe(true);
});
test("a fresh install knows every exam's map before its first connection", () => {
  const m = readManifest(JSON.parse(read("mobile/assets/manifest.json"))); expect(m?.schema).toBe(PACK_SCHEMA); expect(m?.tracks.map(t => t.vendor_track).sort()).toEqual([...VENDOR_TRACKS].sort());
});
test("the phone app carries each exam whole, at the version its list names, with nothing from another exam", () => {
  const m = readManifest(JSON.parse(read("mobile/assets/manifest.json")))!; expect(readdirSync("mobile/assets/packs").sort()).toEqual(VENDOR_TRACKS.map(t => `${t}.pack`).sort());
  for (const t of m.tracks) { const text = read(`mobile/assets/packs/${t.vendor_track}.pack`); expect(createHash("sha256").update(text).digest("hex")).toBe(t.library.sha256); const p = JSON.parse(text) as Pack; expect([p.cert, p.vendor_track, p.n]).toEqual([t.cert, t.vendor_track, 0]); expect(contentProblems(p)).toEqual([]); }
});
test("shared code runs without a browser", () => {
  const found = files("packages/shared").filter(f => /\.tsx?$/.test(f)).flatMap(f => [...code(read(f)).matchAll(/\b(?:window|document|localStorage|sessionStorage|navigator|indexedDB|import\.meta|matchMedia|location)(?:\.[a-zA-Z]|[([])/g)].map(m => `${f}: ${m[0]}`)); expect(found).toEqual([]);
  const web = files("packages/shared").filter(f => /\.tsx?$/.test(f)).flatMap(f => [...read(f).matchAll(/from "([^".][^"]*)"/g)].map(m => m[1])); expect([...new Set(web)].filter(n => !["react", "idb", "@supabase/supabase-js", /* plain JavaScript, no browser needed */ "@noble/curves/nist.js", "@bytesized/platform", "@bytesized/material"].includes(n))).toEqual([]);
});
test("no secret and no private key is in the phone app or its settings", () => {
  const text = [...files("mobile/src"), "mobile/app.config.ts", "mobile/eas.json", "mobile/eas-project.json", "config/public.json"].map(f => [f, read(f)]); expect(text.filter(([, s]) => /sb_secret_[A-Za-z0-9]|service_role["']?\s*:\s*["']ey|BEGIN (RSA |EC )?PRIVATE KEY|postgres(ql)?:\/\/\w/.test(s)).map(([f]) => f)).toEqual([]);
  const ignored = read(".gitignore"); for (const x of [".env*", "*.keystore", "*.jks", "*.p12", "*.p8", "*.apk", "*.aab", "mobile/android/", "mobile/ios/"]) expect(ignored, x).toContain(x);
});
