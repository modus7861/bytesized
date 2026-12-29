import { useEffect } from "react";
import { DEFAULT_AVATAR } from "@bytesized/shared/avatar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { repairApp } from "~/platform/reset";
import { Btn, H1, InkRoot, Page, T, V } from "~/ui/kit";
import Character from "./Character";
import * as SplashScreen from "expo-splash-screen";

/** Shown when a screen fails. What went wrong goes to the console, never to the learner. */
export default function Crash({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => { console.error("ByteSized crashed:", error); void SplashScreen.hideAsync().catch(() => {}); }, [error]);
  return <SafeAreaProvider><InkRoot><V c="flex-1 bg-canvas pt-12"><Page><Character look={DEFAULT_AVATAR} mood="encouraging" size={96} /><H1>This screen stopped working</H1><T>Your saved progress is still on this device. Reload first. If it happens again, repair the app files.</T><V c="flex-row flex-wrap gap-2"><Btn c="btn-primary" onPress={() => void retry()}>Reload</Btn><Btn onPress={() => void repairApp()}>Repair app</Btn></V></Page></V></InkRoot></SafeAreaProvider>;
}
