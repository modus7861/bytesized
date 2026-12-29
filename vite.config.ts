import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { materialProblems } from "./scripts/material.ts";
import { packFiles } from "./scripts/packs.ts";
import { describeEnvProblem, isSecretKey } from "./packages/shared/keyCheck.ts";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const json = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));

/**
 * Public settings come from config/public.json, so a deploy needs nothing but this repository.
 * VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY override it when set (Vercel, .env.local).
 */
function publicSettings(mode: string, building: boolean) {
  const env = loadEnv(mode, process.cwd(), "VITE_"); const file = json("./config/public.json");
  const url = env.VITE_SUPABASE_URL || file.supabaseUrl || ""; const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || file.supabasePublishableKey || "";
  if (building) {
    for (const [name, value] of Object.entries({ ...env, "config/public.json": key })) if (isSecretKey(value)) throw new Error(`${name} holds a Supabase secret key. It would ship to every visitor. Rotate it, then use the publishable key.`);
    const problem = describeEnvProblem(url.trim().replace(/\/+$/, ""), key.trim());
    if (problem && process.env.VERCEL) throw new Error(`Refusing to deploy without a working Supabase config. ${problem}`);
    if (problem) console.warn(`\n[ByteSized] ${problem} This build runs in offline-only mode.\n`);
  }
  process.env.VITE_SUPABASE_URL = url; process.env.VITE_SUPABASE_PUBLISHABLE_KEY = key;
}

/** Stops the build when an item rests on another exam's reviewer, two exams share a sentence, or an activity can no longer be filled. */
const sealedMaterial = (): Plugin => ({ name: "bytesized-sealed-material", apply: "build", buildStart() { const bad = materialProblems(); if (bad.length) this.error(`Study material is not sealed per exam:\n- ${bad.slice(0, 20).join("\n- ")}`); } });

/** Publishes the phone app's offline packs with every web build, so a content change reaches phones the moment it is deployed. The web app never loads them. */
const offlinePacks = (): Plugin => ({ name: "bytesized-offline-packs",
  generateBundle() { const { files, manifest } = packFiles(json("./package.json").version); for (const [name, source] of files) this.emitFile({ type: "asset", fileName: `packs/${name}`, source }); console.log(`Offline packs ${manifest.version}: ${files.size} files`); },
  configureServer(server) { let files: Map<string, string> | undefined; server.middlewares.use("/packs", (req, res, next) => { files ??= packFiles(json("./package.json").version).files; const text = files.get((req.url ?? "").split("?")[0].slice(1)); if (!text) return next(); res.setHeader("content-type", "application/json"); res.end(text); }); } });

/** Tells Android and iPhone that the app may open this site's sign-in links. A phone checks these files when the app is installed. */
const appLinks = (): Plugin => ({ name: "bytesized-app-links", generateBundle() {
  const { appId, appleTeamId, androidCerts } = json("./config/public.json"); const emit = (name: string, body: unknown) => this.emitFile({ type: "asset", fileName: `.well-known/${name}`, source: JSON.stringify(body, null, 2) });
  emit("assetlinks.json", [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: appId, sha256_cert_fingerprints: Object.values(androidCerts) } }]);
  if (appleTeamId) emit("apple-app-site-association", { applinks: { details: [{ appIDs: [`${appleTeamId}.${appId}`], components: [{ "/": "/auth/confirm" }] }] } });
} });

export default defineConfig(({ mode, command }) => {
  if (mode !== "test") publicSettings(mode, command === "build");
  return {
    // What the shared code asks of the web app. See packages/shared/app/platform.ts.
    resolve: { alias: { "@bytesized/platform": at("./src/platform.ts"), "@bytesized/material": at("./src/data/material.ts") }, dedupe: ["react", "react-dom"] },
    define: { __ACCOUNT_REQUIRED__: JSON.stringify(process.env.ACCOUNT_REQUIRED ? process.env.ACCOUNT_REQUIRED === "1" : json("./config/public.json").accountRequired === true), __LEASE_KEYS__: JSON.stringify(json("./config/public.json").leaseKeys), __APP_VERSION__: JSON.stringify(json("./package.json").version) },
    plugins: [sealedMaterial(), offlinePacks(), appLinks(), react(), VitePWA({
      registerType: "autoUpdate", includeAssets: ["icon.svg", "apple-touch-icon.png"],
      workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"], cleanupOutdatedCaches: true, skipWaiting: true, clientsClaim: true, navigateFallback: "/index.html" },
      manifest: {
        id: "/", name: "ByteSized", short_name: "ByteSized", description: "Exam campaigns for cybersecurity certifications. Works offline.",
        start_url: "/home", scope: "/", display: "standalone", theme_color: "#0b1118", background_color: "#0b1118",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      },
    })],
    test: { include: ["tests/**/*.test.ts"] },
  };
});
