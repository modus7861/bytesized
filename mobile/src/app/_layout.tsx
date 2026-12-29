import { useFonts } from "expo-font";
import { type Href, Redirect, Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { accessNow, useAccess } from "@bytesized/shared/app/access";
import { AuthProvider, mayStudy, readAccess, useAuth } from "@bytesized/shared/app/auth";
import { isFresh, useOnboarded } from "@bytesized/shared/app/onboarding";
import { usePath } from "@bytesized/shared/app/prefs";
import { useResetting } from "@bytesized/shared/app/reset";
import { useTour } from "@bytesized/shared/app/tour";
import { isDoor, turnedTo } from "@bytesized/shared/doors";
import { CANVAS } from "@bytesized/shared/copy/tokens";
import { lookAt } from "~/parts/Character";
import Gate, { useHeld } from "~/parts/Gate";
import Launch, { LIMIT } from "~/parts/Launch";
import Tour from "~/parts/Tour";
import { platform, useCalm, useOnline } from "~/platform";
import { checkForUpdates, guardDownloads, keepAtHand, loadPacks, shelve } from "~/platform/material";
import { mark, timed, watchStalls } from "~/platform/trace";
import { opened } from "~/ui/rest";
import { InkRoot, useColor, useEnv } from "~/ui/kit";
import { startSound } from "~/ui/sound";
import { SpeechLayer } from "~/ui/speech";
export { default as ErrorBoundary } from "~/parts/Crash";

export const unstable_settings = { anchor: "(tabs)" };
void SplashScreen.preventAutoHideAsync().catch(() => {}); SplashScreen.setOptions({ duration: 0, fade: false }); // Launch looks the same and takes over
guardDownloads((cert, asked) => { const { view, policy } = accessNow(); return !mayStudy() || view !== "open" || (asked && policy.downloads === false) || (!!policy.tracks && !policy.tracks.includes(cert)); });
const FONTS = {
  "Sans-400": require("@expo-google-fonts/ibm-plex-sans/400Regular/IBMPlexSans_400Regular.ttf"), "Sans-700": require("@expo-google-fonts/ibm-plex-sans/700Bold/IBMPlexSans_700Bold.ttf"), "Mono-400": require("@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf"),
  "Condensed-600": require("@expo-google-fonts/ibm-plex-sans-condensed/600SemiBold/IBMPlexSansCondensed_600SemiBold.ttf"), "Condensed-700": require("@expo-google-fonts/ibm-plex-sans-condensed/700Bold/IBMPlexSansCondensed_700Bold.ttf"),
};

/** A new account starts with its welcome, wherever its first link leads, until that is finished or skipped. */
function Guide() { const at = usePathname(); const { user, id, member, admin } = useAuth(); const { on: started } = useTour(); const on = started && !admin; useOnboarded(id); const due = !!user && !admin && isFresh(user) && !on && at !== "/welcome" && !isDoor(at); const turned = turnedTo(at, { member, admin, resetting: useResetting() }); return turned && at !== "/" ? <Redirect key={turned} href={turned as Href} /> : due ? <Redirect href="/welcome" /> : on ? <Tour at={at} /> : null; }
/** Keeps the active path's material fresh whenever there is a connection, and asks the site what is new when the app comes back. */
function Stock() { const path = usePath(); const online = useOnline(); useEffect(() => { const look = () => { if (path) void keepAtHand(path); else void checkForUpdates(); }; look(); return platform.onVisible(look); }, [path, online]); return null; }

/** Without an account, for a super admin, or while an account is held, no exam is in memory. The files stay on the phone and open again with the account. */
function Shelf() { const { member, admin } = useAuth(); const resetting = useResetting(); const open = useAccess().view === "open" && member && !admin && !resetting; const [was, setWas] = useState(open); useEffect(() => { if (open === was) return; setWas(open); if (open) void loadPacks(); else shelve(); }, [open, was]); return open ? <Stock /> : null; }

/** Pages that exist only for someone who is logged in. When that ends they leave the history too, so there is nothing to go back to. tests/doors.test.ts checks that no page is missing here. */
const MEMBERS = ["admin", "character", "community", "discuss", "downloads", "drill", "guide", "leaderboard", "lesson/[n]", "menu", "onboarding/paths", "paths/index", "paths/import", "welcome"];
/** And the ones for a super admin, who has these and Settings instead. */
const ADMINS = ["console/index", "console/[id]"];
function Pages() {
  const { member, admin } = useAuth(); const inside = !useResetting() && member; const held = useHeld();
  const color = useColor(); const { light } = useEnv(); const calm = useCalm(); useEffect(() => { void SystemUI.setBackgroundColorAsync(color("canvas")).catch(() => {}); }, [light]); // eslint-disable-line react-hooks/exhaustive-deps
  return <View style={{ flex: 1, backgroundColor: color("canvas") }} onTouchStart={e => lookAt(e.nativeEvent.pageX, e.nativeEvent.pageY)}><StatusBar style={light ? "dark" : "light"} />
    <View style={{ flex: 1 }} pointerEvents={held ? "none" : "auto"} accessibilityElementsHidden={!!held} importantForAccessibility={held ? "no-hide-descendants" : "auto"}><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color("canvas") }, animation: calm ? "none" : "default" }}><Stack.Screen name="index" options={{ animation: "fade" }} />{["login", "signup", "forgot-password", "reset-password"].map(n => <Stack.Screen key={n} name={n} options={{ animation: calm ? "none" : "fade" }} />)}
      <Stack.Protected guard={inside}><Stack.Screen name="(tabs)" options={{ animation: calm ? "none" : "fade" }} /></Stack.Protected><Stack.Protected guard={inside && admin}>{ADMINS.map(n => <Stack.Screen key={n} name={n} options={{ animation: calm || n === "console/index" ? "none" : "default" }} />)}</Stack.Protected>
      <Stack.Protected guard={inside && !admin}><Stack.Screen name="play" options={{ animation: calm ? "none" : "slide_from_bottom", gestureEnabled: false }} />{MEMBERS.map(n => <Stack.Screen key={n} name={n} />)}</Stack.Protected></Stack>{(!held || held === "out") && <Guide />}<SpeechLayer /></View><Shelf />{held && <Gate held={held} />}</View>;
}
export default function Root() {
  const [fonts, failed] = useFonts(FONTS); const [stocked, setStocked] = useState(false); const [late, setLate] = useState(false); const [build, setBuild] = useState(false); const [over, setOver] = useState(false);
  useEffect(() => { void timed("opening the packs", async () => { await readAccess().catch(() => {}); if (mayStudy()) await loadPacks(); }).finally(() => setStocked(true)); const t = setTimeout(() => setLate(true), LIMIT); return () => clearTimeout(t); }, []);
  const ready = ((fonts || !!failed) && stocked) || late; useEffect(watchStalls, []); useEffect(() => (over ? startSound() : undefined), [over]); // players are made on the thread that draws, so they wait for the animation
  useEffect(() => { if (build) requestAnimationFrame(() => mark("first page")); }, [build]);
  const shown = useCallback(() => SplashScreen.hideAsync(), []); const start = useCallback(() => setBuild(true), []); const done = useCallback(() => { setOver(true); opened(); }, []);
  useEffect(() => { const t = setTimeout(() => { shown().catch(() => {}); start(); done(); }, LIMIT + 3000); return () => clearTimeout(t); }, [shown, start, done]); // even if the animation never reports back
  return <GestureHandlerRootView style={{ flex: 1, backgroundColor: CANVAS }}><SafeAreaProvider><InkRoot>{build && <AuthProvider><Pages /></AuthProvider>}{!over && <Launch ready={ready} fonts={fonts || !!failed} onShown={shown} onBuild={start} onDone={done} />}</InkRoot></SafeAreaProvider></GestureHandlerRootView>;
}
