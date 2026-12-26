import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { Platform } from "react-native";
import type { Cue } from "@bytesized/shared/art/cues";
import type { Avatar } from "@bytesized/shared/avatar";
import { avatarNow, mixNow, soundOn } from "@bytesized/shared/app/prefs";
import type { Bus } from "@bytesized/shared/prefs";
import { platform } from "~/platform";
import { SOUNDS, type SoundName } from "~/platform/sounds";
import { pool } from "./pool";
import { feel } from "./touch";

/** Plays recordings of the web app's own cues. They are compiled into the app, so they need no signal and no download. */
const BUS: Record<Cue, Bus> = { tap: "touch", page: "touch", beam: "touch", grab: "touch", boing: "touch", spark: "rewards", lock: "answers", correct: "answers", miss: "answers", mastered: "rewards", checkpoint: "rewards", perfect: "rewards", milestone: "rewards", decay: "alerts", ready: "alerts", synced: "alerts" };
const players = pool((name, broken) => { const p = createAudioPlayer(SOUNDS[name as SoundName], { updateInterval: 1000 }); p.addListener("playbackStatusUpdate", s => { if (s.error) broken(); }); return p; });
function sound(name: SoundName, bus: Bus) {
  if (!soundOn() || !platform.visible()) return; const volume = Math.min(1, (mixNow()[bus] / 10) ** 1.4 * 1.25); if (volume <= 0) return;
  try { players.play(name, volume * (0.9 + Math.random() * 0.1)); } catch { /* sound is never worth an error */ }
}
/** Loaded one at a time while the app is idle, so neither the first tap nor the first page waits for them. */
const FIRST: SoundName[] = ["tap", "lock", "correct-0", "miss", "page", "correct-1", "mastered"]; let warming: ReturnType<typeof setTimeout> | undefined;
function warm(i = 0) { clearTimeout(warming); warming = setTimeout(() => { const name = [...FIRST, `voice-${avatarNow().kind}` as const][i]; if (!name || !soundOn()) return; try { players.ready(name); } catch { /* loaded on first use instead */ } warm(i + 1); }, i ? 90 : 700); }
/**
 * Called once as the app starts. On Android a phone on vibrate would otherwise refuse every sound an app plays, even though its media volume is up, and most phones are on vibrate all day.
 * There the app's own switch and the volume keys decide. On an iPhone the silent switch still wins, as people expect. Music from other apps keeps playing.
 */
export function startSound() {
  void setAudioModeAsync({ playsInSilentMode: Platform.OS === "android", interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {});
  warm(); const off = [platform.onVisible(() => warm()), platform.onLeave(() => { clearTimeout(warming); players.empty(); })]; return () => { off.forEach(f => f()); clearTimeout(warming); players.empty(); };
}
export const play = (cue: Cue, step = 0) => { feel(cue); sound(cue === "correct" ? `correct-${Math.min(8, step)}` as SoundName : cue as SoundName, BUS[cue]); };
export const voice = (kind: Avatar["kind"]) => sound(`voice-${kind}`, "touch");
