import { useFonts } from "expo-font";
import { Redirect, Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@bytesized/shared/app/auth";
import { isFresh, useOnboarded } from "@bytesized/shared/app/onboarding";
import { usePath } from "@bytesized/shared/app/prefs";
import { useTour } from "@bytesized/shared/app/tour";
import { lookAt } from "~/parts/Character";
import Tour from "~/parts/Tour";
import { platform, useCalm, useOnline } from "~/platform";
import { checkForUpdates, keepAtHand, loadPacks } from "~/platform/material";
import { mark, timed, watchStalls } from "~/platform/trace";
import { InkRoot, useColor, useEnv } from "~/ui/kit";
import { startSound } from "~/ui/sound";
import { SpeechLayer } from "~/ui/speech";
export { default as ErrorBoundary } from "~/parts/Crash";

export const unstable_settings = { anchor: "(tabs)" };
void SplashScreen.preventAutoHideAsync().catch(() => {}); SplashScreen.setOptions({ duration: 240, fade: true });
const FONTS = {
  "Sans-400": require("@expo-google-fonts/ibm-plex-sans/400Regular/IBMPlexSans_400Regular.ttf"), "Sans-700": require("@expo-google-fonts/ibm-plex-sans/700Bold/IBMPlexSans_700Bold.ttf"), "Mono-400": require("@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf"),
  "Condensed-600": require("@expo-google-fonts/ibm-plex-sans-condensed/600SemiBold/IBMPlexSansCondensed_600SemiBold.ttf"), "Condensed-700": require("@expo-google-fonts/ibm-plex-sans-condensed/700Bold/IBMPlexSansCondensed_700Bold.ttf"),
};

/** A new account starts with its welcome, wherever its first link leads, until that is finished or skipped. */
function Guide() { const at = usePathname(); const { user, id } = useAuth(); const { on } = useTour(); useOnboarded(id); const due = !!user && isFresh(user) && !on && !["/welcome", "/login", "/signup"].includes(at); return due ? <Redirect href="/welcome" /> : on ? <Tour at={at} /> : null; }
/** Keeps the active path's material fresh whenever there is a connection, and asks the site what is new when the app comes back. */
function Stock() { const path = usePath(); const online = useOnline(); useEffect(() => { const look = () => { if (path) void keepAtHand(path); else void checkForUpdates(); }; look(); return platform.onVisible(look); }, [path, online]); return null; }

function Pages() {
  const color = useColor(); const { light } = useEnv(); const calm = useCalm(); useEffect(() => { void SystemUI.setBackgroundColorAsync(color("canvas")).catch(() => {}); }, [light]); // eslint-disable-line react-hooks/exhaustive-deps
  return <View style={{ flex: 1, backgroundColor: color("canvas") }} onTouchStart={e => lookAt(e.nativeEvent.pageX, e.nativeEvent.pageY)}><StatusBar style={light ? "dark" : "light"} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color("canvas") }, animation: calm ? "none" : "default" }}><Stack.Screen name="index" options={{ animation: "fade" }} /><Stack.Screen name="(tabs)" options={{ animation: calm ? "none" : "fade" }} /><Stack.Screen name="login" options={{ animation: "fade" }} /><Stack.Screen name="signup" options={{ animation: "fade" }} /><Stack.Screen name="play" options={{ animation: calm ? "none" : "slide_from_bottom", gestureEnabled: false }} /></Stack><Guide /><Stock /><SpeechLayer /></View>;
}
export default function Root() {
  const [fonts, failed] = useFonts(FONTS); const [stocked, setStocked] = useState(false); useEffect(() => { void timed("opening the packs", loadPacks).finally(() => setStocked(true)); }, []); const ready = (fonts || !!failed) && stocked;
  useEffect(watchStalls, []); useEffect(startSound, []); useEffect(() => { if (ready) requestAnimationFrame(() => { mark("first page"); void SplashScreen.hideAsync().catch(() => {}); }); }, [ready]); if (!ready) return null;
  return <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><InkRoot><AuthProvider><Pages /></AuthProvider></InkRoot></SafeAreaProvider></GestureHandlerRootView>;
}
