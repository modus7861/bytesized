import { saveSound, useSound } from "@bytesized/shared/app/prefs";
import { play } from "../lib/sound";
import Icon from "./Icon";

/** Turning sound on plays the cue, so the tap itself shows what changed. */
export default function SoundToggle({ className = "", words = false }: { className?: string; words?: boolean }) {
  const on = useSound(); const flip = () => { saveSound(!on); if (!on) play("ready"); };
  return <button type="button" aria-pressed={on} aria-label="Sound effects" title={on ? "Sound is on" : "Sound is off"} onClick={flip} className={`press inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl ${className}`}><Icon name={on ? "sound" : "mute"} />{words && <span aria-hidden>{on ? "Sound on" : "Sound off"}</span>}</button>;
}
