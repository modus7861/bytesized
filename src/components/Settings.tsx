import { BUSES, type Bus } from "../../shared/prefs";
import { saveDances, saveMix, saveTheme, useDances, useMix, useSound, useTheme } from "../lib/prefs";
import { play, type Cue } from "../lib/sound";
import SoundToggle from "./SoundToggle";

const ROW: Record<Bus, [label: string, sample: Cue]> = { touch: ["Taps and characters", "tap"], answers: ["Right and wrong", "correct"], rewards: ["Levels and Checkpoints", "mastered"], alerts: ["Reminders and sync", "ready"] };
/** Look and sound. Each slider plays its own kind of sound when you let go. */
export default function Settings() {
  const theme = useTheme(); const mix = useMix(); const on = useSound(); const dances = useDances();
  return <section aria-label="Look and sound" className="card space-y-5 p-5"><div className="space-y-3"><h2 className="heading">Look</h2><div role="group" aria-label="Theme" className="grid grid-cols-2 gap-2">{(["dark", "light"] as const).map(t => <button key={t} aria-pressed={theme === t} onClick={() => { saveTheme(t); play("tap"); }} className={`btn ${theme === t ? "on" : ""}`}>{t === "dark" ? "Dark" : "Light"}</button>)}</div><label className="flex min-h-11 cursor-pointer items-center justify-between gap-3"><span><b className="block">Dance during long waits</b><span className="text-sm text-muted">Your character always holds still when your device asks for less motion.</span></span><input type="checkbox" className="size-6 shrink-0 accent-primary" checked={dances} onChange={e => { saveDances(e.target.checked); play("tap"); }} /></label></div>
    <div className="space-y-3"><div className="flex items-center justify-between gap-3"><h2 className="heading">Sound</h2><SoundToggle words className="border border-edge px-4 font-bold" /></div><p className="text-sm text-muted">Starts off when your device asks for less motion.</p>
      {BUSES.map(b => <label key={b} className={`block ${on ? "" : "opacity-60"}`}><span className="flex justify-between text-sm font-bold"><span>{ROW[b][0]}</span><span className="text-muted">{mix[b] ? mix[b] * 10 + "%" : "Muted"}</span></span><input type="range" min={0} max={10} disabled={!on} value={mix[b]} onChange={e => saveMix({ ...mix, [b]: Number(e.target.value) })} onPointerUp={() => play(ROW[b][1], 2)} onKeyUp={() => play(ROW[b][1], 2)} className="h-11 w-full accent-primary" /></label>)}</div></section>;
}
