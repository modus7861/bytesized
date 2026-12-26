import { readFileSync } from "node:fs";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { materialProblems } from "./scripts/material.ts";
import { describeEnvProblem, isSecretKey } from "./shared/keyCheck.ts";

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

export default defineConfig(({ mode, command }) => {
  if (mode !== "test") publicSettings(mode, command === "build");
  return {
    define: { __ACCOUNT_REQUIRED__: JSON.stringify(process.env.ACCOUNT_REQUIRED ? process.env.ACCOUNT_REQUIRED === "1" : json("./config/public.json").accountRequired === true), __APP_VERSION__: JSON.stringify(json("./package.json").version) },
    plugins: [sealedMaterial(), react(), VitePWA({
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
