import { BUSES } from "@bytesized/shared/prefs";
import { saveBuzz, saveDances, saveMix, saveTheme, useBuzz, useDances, useMix, useSound, useTheme } from "@bytesized/shared/app/prefs";
import { SOUND_ROW } from "@bytesized/shared/copy/words";
import { play } from "../lib/sound";
import SoundToggle from "./SoundToggle";

/** `plain` is for a super admin, who has no character. */
export function LookSettings({ plain }: { plain?: boolean }) {
  const theme = useTheme(); const dances = useDances();
  return <section aria-label="Look and motion" className="card space-y-3 p-5"><h2 className="heading">Look</h2><div role="group" aria-label="Theme" className="grid grid-cols-2 gap-2">{(["dark", "light"] as const).map(t => <button key={t} aria-pressed={theme === t} onClick={() => { saveTheme(t); play("tap"); }} className={`btn ${theme === t ? "on" : ""}`}>{t === "dark" ? "Dark" : "Light"}</button>)}</div>{!plain && <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3"><span><b className="block">Dance during long waits</b><span className="text-sm text-muted">Your character always holds still when your device asks for less motion.</span></span><input type="checkbox" className="size-6 shrink-0 accent-primary" checked={dances} onChange={e => { saveDances(e.target.checked); play("tap"); }} /></label>}</section>;
}
/** Each slider plays its own kind of sound when you let go. */
export function SoundSettings() {
  const mix = useMix(); const on = useSound(); const buzz = useBuzz();
  return <section aria-label="Audio and haptics" className="card space-y-3 p-5"><div className="flex items-center justify-between gap-3"><h2 className="heading">Sound</h2><SoundToggle words className="border border-edge px-4 font-bold" /></div><p className="text-sm text-muted">Starts off when your device asks for less motion.</p>
      {"vibrate" in navigator && <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3"><span><b className="block">Vibration</b><span className="text-sm text-muted">A light tap for right and wrong answers, on devices that can.</span></span><input type="checkbox" className="size-6 shrink-0 accent-primary" checked={buzz} onChange={e => { saveBuzz(e.target.checked); play("tap"); }} /></label>}
      {BUSES.map(b => <label key={b} className={`block ${on ? "" : "opacity-60"}`}><span className="flex justify-between text-sm font-bold"><span>{SOUND_ROW[b][0]}</span><span className="text-muted">{mix[b] ? mix[b] * 10 + "%" : "Muted"}</span></span><input type="range" min={0} max={10} disabled={!on} value={mix[b]} onChange={e => saveMix({ ...mix, [b]: Number(e.target.value) })} onPointerUp={() => play(SOUND_ROW[b][1], 2)} onKeyUp={() => play(SOUND_ROW[b][1], 2)} className="h-11 w-full accent-primary" /></label>)}</section>;
}
