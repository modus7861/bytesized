import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Crypto from "expo-crypto";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from "expo-network";
import { useSyncExternalStore } from "react";
import { AccessibilityInfo, AppState, Platform as System } from "react-native";
import type { Off, Platform, Store } from "@bytesized/shared/app/platform";
import type { Key } from "@bytesized/shared/lease";
import type { Theme } from "@bytesized/shared/app/prefs";
import { store } from "./device";
import { vault } from "./vault";

/** The phone's answers to packages/shared/app/platform.ts. The browser's are in src/platform.ts. */
const extra = (Constants.expoConfig?.extra ?? {}) as { supabaseUrl: string; supabaseKey: string; accountRequired: boolean; packsUrl: string; leaseKeys?: Key[] };
export const PACKS_URL = extra.packsUrl;
const memory = new Map<string, string>(); const session: Store = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => { memory.set(k, v); }, removeItem: k => { memory.delete(k); }, keys: () => [...memory.keys()] };
const list = () => { const fs = new Set<() => void>(); return { on: (f: () => void): Off => { fs.add(f); return () => { fs.delete(f); }; }, tell: () => fs.forEach(f => f()) }; };

let connected = true; const up = list(), down = list();
const heard = (s: Pick<NetworkState, "isConnected" | "isInternetReachable">) => { const now = s.isConnected !== false && s.isInternetReachable !== false; if (now === connected) return; connected = now; (now ? up : down).tell(); };
getNetworkStateAsync().then(heard, () => {}); addNetworkStateListener(heard);
const shown = list(), hidden = list(); let seen = AppState.currentState !== "background";
AppState.addEventListener("change", s => { const now = s === "active"; if (now === seen) return; seen = now; if (now) { getNetworkStateAsync().then(heard, () => {}); shown.tell(); } else hidden.tell(); }); // "inactive" counts as leaving: an app swiped away may get no other warning
let still = false; const stillness = list(); const hush = (v: boolean) => { if (v !== still) { still = v; stillness.tell(); } }; AccessibilityInfo.isReduceMotionEnabled().then(hush, () => {}); AccessibilityInfo.addEventListener("reduceMotionChanged", hush);
let theme: Theme = "dark"; const themed = list();
let line: Promise<unknown> = Promise.resolve();
const buzzes = { right: Haptics.NotificationFeedbackType.Success, wrong: Haptics.NotificationFeedbackType.Error };

/** Signs that the app or the phone is not as it left the store. Someone who controls the phone can hide them, so they are only ever a reason to take access away. */
const signs = new Set<string>(); if (__DEV__) signs.add("dev"); if (System.OS !== "web" && !Device.isDevice) signs.add("emulator"); if (System.OS !== "web") Device.isRootedExperimentalAsync().then(yes => { if (yes) signs.add("root"); }, () => {});
const about = { platform: System.OS, model: [Device.manufacturer, Device.modelName].filter(Boolean).join(" "), os: [Device.osName, Device.osVersion].filter(Boolean).join(" ") };

export const platform: Platform = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || extra.supabaseUrl || "", supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || extra.supabaseKey || "", accountRequired: extra.accountRequired !== false, version: Constants.expoConfig?.version ?? "",
  store, session, online: () => connected, onOnline: up.on, onOffline: down.on, visible: () => seen, onVisible: shown.on, onLeave: hidden.on, calm: () => still, quiet: () => false,
  exclusive(_name, run) { const mine = line.then(run); line = mine.catch(() => {}); return mine; },
  uuid: () => Crypto.randomUUID(), buzz: kind => { void Haptics.notificationAsync(buzzes[kind]).catch(() => {}); },
  theme: () => theme, applyTheme(t) { theme = t; themed.tell(); },
  arrivedOn: () => Linking.getLinkingURL() ?? "", returnTo: path => Linking.createURL(path), forget: k => vault.removeItem(k),
  vault, sealed: System.OS !== "web", leaseKeys: extra.leaseKeys ?? [], device: () => ({ ...about, flags: [...signs] }),
  auth: { storage: vault, detectSessionInUrl: false, flowType: "pkce", persistSession: true, autoRefreshToken: true }, // PKCE: a link caught by another app is useless without the code kept here
};
export const useThemeName = () => useSyncExternalStore(themed.on, platform.theme, platform.theme);
export const useCalm = () => useSyncExternalStore(stillness.on, () => still, () => still);
export const useOnline = () => useSyncExternalStore(f => { const a = up.on(f), b = down.on(f); return () => { a(); b(); }; }, () => connected, () => connected);
