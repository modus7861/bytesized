import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import type { Cue } from "@bytesized/shared/art/cues";
import type { Avatar } from "@bytesized/shared/avatar";
import { mixNow, soundOn } from "@bytesized/shared/app/prefs";
import type { Bus } from "@bytesized/shared/prefs";
import { SOUNDS, type SoundName } from "~/platform/sounds";

/** Plays recordings of the web app's own cues. They ship with the app, so they work with no signal. Two players per cue let a quick second tap overlap the first. */
const BUS: Record<Cue, Bus> = { tap: "touch", page: "touch", beam: "touch", grab: "touch", boing: "touch", spark: "rewards", lock: "answers", correct: "answers", miss: "answers", mastered: "rewards", checkpoint: "rewards", milestone: "rewards", decay: "alerts", ready: "alerts", synced: "alerts" };
const players = new Map<SoundName, { list: AudioPlayer[]; next: number }>(); let asked = false;
function sound(name: SoundName, bus: Bus) {
  if (!soundOn()) return; const volume = Math.min(1, (mixNow()[bus] / 10) ** 1.6); if (volume <= 0) return;
  try {
    if (!asked) { asked = true; void setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {}); } // the ringer switch and the learner's own music both win
    let p = players.get(name); if (!p) players.set(name, p = { list: [], next: 0 }); const i = p.next; p.next = (i + 1) % 2; const player = (p.list[i] ??= createAudioPlayer(SOUNDS[name])); player.volume = volume * (0.9 + Math.random() * 0.1); void player.seekTo(0).then(() => player.play(), () => player.play());
  } catch { /* sound is never worth an error */ }
}
export const play = (cue: Cue, step = 0) => sound(cue === "correct" ? `correct-${Math.min(8, step)}` as SoundName : cue as SoundName, BUS[cue]);
export const voice = (kind: Avatar["kind"]) => sound(`voice-${kind}`, "touch");
