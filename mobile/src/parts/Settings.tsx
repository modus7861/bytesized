import Slider from "@react-native-community/slider";
import { Platform } from "react-native";
import { saveBuzz, saveDances, saveMix, saveSound, saveTheme, useBuzz, useDances, useMix, useSound, useTheme } from "@bytesized/shared/app/prefs";
import { SOUND_ROW } from "@bytesized/shared/copy/words";
import { BUSES } from "@bytesized/shared/prefs";
import { H2, Row, T, useColor, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import { tick } from "~/ui/touch";
import { Choice, Toggle } from "./Controls";

/** `plain` is for a super admin, who has no character. */
export function LookSettings({ plain }: { plain?: boolean }) {
  const theme = useTheme(); const dances = useDances();
  return <V c="card gap-3 p-5"><H2>Look</H2><Choice label="Theme" value={theme} options={[["dark", "Dark"], ["light", "Light"]]} onPick={t => { saveTheme(t); play("tap"); }} />{!plain && <Toggle on={dances} set={saveDances} title="Dance during long waits" text="Your character always holds still when your phone asks for less motion." />}</V>;
}
/** Each slider plays its own kind of sound when you let go. */
export function SoundSettings() {
  const mix = useMix(); const on = useSound(); const buzz = useBuzz(); const color = useColor();
  return <V c="card gap-3 p-5"><H2>Sound</H2><Toggle on={on} set={v => { saveSound(v); if (v) play("ready"); }} title={on ? "Sound on" : "Sound off"} text={Platform.OS === "android" ? "Plays through your media volume, even when your phone is on vibrate." : "The silent switch on your phone still mutes everything."} /><Toggle on={buzz} set={v => { saveBuzz(v); tick(); }} title="Vibration" text="A light tap for answers, levels and things you drag." />
      {BUSES.map(b => <V key={b} c={on ? "" : "opacity-60"}><Row c="justify-between text-sm font-bold"><T>{SOUND_ROW[b][0]}</T><T c="text-muted">{mix[b] ? `${mix[b] * 10}%` : "Muted"}</T></Row><Slider accessibilityLabel={SOUND_ROW[b][0]} style={{ height: 44 }} minimumValue={0} maximumValue={10} step={1} disabled={!on} value={mix[b]} minimumTrackTintColor={color("primary")} maximumTrackTintColor={color("edge")} thumbTintColor={color("primary")} onSlidingComplete={v => { saveMix({ ...mix, [b]: Math.round(v) }); play(SOUND_ROW[b][1], 2); }} /></V>)}</V>;
}
