import Slider from "@react-native-community/slider";
import { saveDances, saveMix, saveSound, saveTheme, useDances, useMix, useSound, useTheme } from "@bytesized/shared/app/prefs";
import { SOUND_ROW } from "@bytesized/shared/copy/words";
import { BUSES } from "@bytesized/shared/prefs";
import { H2, Row, T, useColor, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import { Choice, Toggle } from "./Controls";

/** Look and sound. Each slider plays its own kind of sound when you let go. */
export default function Settings() {
  const theme = useTheme(); const mix = useMix(); const on = useSound(); const dances = useDances(); const color = useColor();
  return <V c="card gap-5 p-5"><V c="gap-3"><H2>Look</H2><Choice label="Theme" value={theme} options={[["dark", "Dark"], ["light", "Light"]]} onPick={t => { saveTheme(t); play("tap"); }} /><Toggle on={dances} set={saveDances} title="Dance during long waits" text="Your character always holds still when your phone asks for less motion." /></V>
    <V c="gap-3"><H2>Sound</H2><Toggle on={on} set={v => { saveSound(v); if (v) play("ready"); }} title={on ? "Sound on" : "Sound off"} text="Starts off when your phone asks for less motion. Silent mode always wins." />
      {BUSES.map(b => <V key={b} c={on ? "" : "opacity-60"}><Row c="justify-between text-sm font-bold"><T>{SOUND_ROW[b][0]}</T><T c="text-muted">{mix[b] ? `${mix[b] * 10}%` : "Muted"}</T></Row><Slider accessibilityLabel={SOUND_ROW[b][0]} style={{ height: 44 }} minimumValue={0} maximumValue={10} step={1} disabled={!on} value={mix[b]} minimumTrackTintColor={color("primary")} maximumTrackTintColor={color("edge")} thumbTintColor={color("primary")} onSlidingComplete={v => { saveMix({ ...mix, [b]: Math.round(v) }); play(SOUND_ROW[b][1], 2); }} /></V>)}</V></V>;
}
