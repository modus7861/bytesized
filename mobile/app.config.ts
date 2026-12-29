import type { ExpoConfig } from "expo/config";
import live from "../config/public.json";
import eas from "./eas-project.json";

/** The identity of the native app. Anything that changes the native side changes the runtime fingerprint, so an update can never reach an app that cannot run it. */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || live.supabaseUrl, key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || live.supabasePublishableKey;
// Everything here is readable by anyone who opens the app file, so a secret must stop the build. Neither check prints the value it found.
const secret = (v: string) => { if (/sb_secret_|postgres(ql)?:\/\//i.test(v)) return true; try { return JSON.parse(Buffer.from(v.split(".")[1] ?? "", "base64url").toString()).role === "service_role"; } catch { return false; } };
for (const [name, value] of [["the publishable key", key], ...Object.entries(process.env).filter(([k]) => k.startsWith("EXPO_PUBLIC_"))]) if (secret(String(value))) throw new Error(`${name} holds a secret. Rotate it in Supabase, then use the publishable key.`);
if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)) throw new Error("EXPO_PUBLIC_SUPABASE_URL should look like https://<project ref>.supabase.co");

const CANVAS = "#10171F"; // the app's own dark background, so the splash screen turns into the first page with no flash
const config: ExpoConfig = {
  name: "ByteSized", slug: "bytesized", scheme: "bytesized", version: "1.0.6", ...(eas.owner ? { owner: eas.owner } : {}),
  orientation: "portrait", icon: "./assets/icon.png", userInterfaceStyle: "dark", backgroundColor: CANVAS,
  platforms: ["ios", "android", "web"],
  ios: { bundleIdentifier: "app.bytesized.exam", supportsTablet: true, config: { usesNonExemptEncryption: false }, ...(live.appleTeamId ? { associatedDomains: [`applinks:${new URL(live.site).host}`] } : {}) },
  android: { package: "app.bytesized.exam", allowBackup: false, intentFilters: [{ action: "VIEW", autoVerify: true, data: [{ scheme: "https", host: new URL(live.site).host, path: "/auth/confirm" }], category: ["BROWSABLE", "DEFAULT"] }], adaptiveIcon: { foregroundImage: "./assets/icon-front.png", monochromeImage: "./assets/icon-mono.png", backgroundColor: "#0B1118" }, blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.READ_MEDIA_IMAGES", "android.permission.READ_MEDIA_VIDEO", "android.permission.READ_MEDIA_AUDIO", "android.permission.READ_MEDIA_VISUAL_USER_SELECTED", "android.permission.SYSTEM_ALERT_WINDOW"] },
  web: { output: "single", bundler: "metro", favicon: "./assets/icon.png" }, // only used to look at the screens on a computer
  plugins: [
    "expo-router", "expo-font", "expo-sqlite", "expo-asset", "expo-sharing", "expo-status-bar", ["expo-secure-store", { configureAndroidBackup: false, faceIDPermission: false }],
    ["expo-splash-screen", { image: "./assets/splash.png", imageWidth: 160, resizeMode: "contain", backgroundColor: CANVAS, dark: { image: "./assets/splash.png", backgroundColor: CANVAS } }],
    ["expo-audio", { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
    ["expo-media-library", { photosPermission: false, savePhotosPermission: "ByteSized saves your progress image to your photos when you ask it to.", granularPermissions: [] }],
  ],
  experiments: { typedRoutes: false, tsconfigPaths: false },
  runtimeVersion: { policy: "fingerprint" },
  updates: { ...(eas.projectId ? { url: `https://u.expo.dev/${eas.projectId}` } : {}), checkAutomatically: "ON_LOAD", fallbackToCacheTimeout: 0 },
  extra: { supabaseUrl: url, supabaseKey: key, accountRequired: live.accountRequired, leaseKeys: live.leaseKeys, packsUrl: process.env.EXPO_PUBLIC_PACKS_URL || "https://bytesized-alpha.vercel.app/packs/", ...(eas.projectId ? { eas: { projectId: eas.projectId } } : {}) },
};
export default config;
