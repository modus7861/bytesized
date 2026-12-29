import { useEffect, useRef, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { saveAvatar, useAvatar } from "@bytesized/shared/app/prefs";
import { useSquad } from "@bytesized/shared/app/social";
import { anyLook, PARTS, type Avatar } from "@bytesized/shared/avatar";
import { GROUPS, MOODS, SHOWS } from "@bytesized/shared/copy/words";
import { FRAME_AT } from "@bytesized/shared/social";
import Buddy from "~/parts/Buddy";
import Character, { type Act } from "~/parts/Character";
import { Choice, Word } from "~/parts/Controls";
import Screen, { back } from "~/parts/Screen";
import { Btn, go, Grid, H1, H2, Page, Reveal, T, V } from "~/ui/kit";
import { play, voice } from "~/ui/sound";

/** Preview and parts. Each pick is saved on the device at once, and to the account when signed in. The welcome brings its own buttons. */
export function Builder({ welcome }: { welcome?: boolean }) {
  const look = useAvatar(); const [n, setN] = useState(0); const [mood, setMood] = useState(0); const [show, setShow] = useState<Act>(); const [tab, setTab] = useState<keyof Avatar>("kind"); const reel = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => () => clearTimeout(reel.current), []); const { squad } = useSquad(); const done = squad?.finished ?? 0; const save = (a: Avatar) => { setShow(undefined); saveAvatar(a); voice(a.kind); setN(n + 1); };
  const perform = (a: Act) => { clearTimeout(reel.current); setShow(undefined); requestAnimationFrame(() => setShow(a)); play(a === "cheer" ? "correct" : a === "win" ? "mastered" : "perfect"); reel.current = setTimeout(() => setShow(undefined), a === "cheer" ? 1600 : 9000); };
  const tabs = (Object.keys(GROUPS) as (keyof Avatar)[]).filter(k => k !== "frame" || !welcome); // one group at a time: forty pictures at once is too many for a small phone
  return <V c="gap-6"><V accessibilityLabel={`Preview: ${GROUPS.tint.names[look.tint]} ${GROUPS.kind.names[look.kind]}`} c="card items-center gap-4 p-5"><Reveal key={n} kind="settle" c="pt-8"><Buddy look={look} mood={MOODS[mood][0]} act={show} size={176} name="your character" /></Reveal>
      <V c="w-full"><Choice label="Try a reaction" cols={3} small value={String(mood)} options={MOODS.map(([, l], i) => [String(i), l] as const)} onPick={v => { setShow(undefined); setMood(Number(v)); play("tap"); }} /></V>
      <V c="w-full"><Grid cols={3} gap={8}>{SHOWS.map(([a, l]) => <Btn key={a} c="btn-small w-full px-1" onPress={() => perform(a)}>{l}</Btn>)}</Grid></V>
      <V c="w-full flex-row gap-2">{!welcome && <Btn c="btn-primary flex-1" onPress={() => back("/account")}>Done</Btn>}<Btn c="flex-1" onPress={() => save(anyLook(look))}>Surprise me</Btn></V></V>
    <V accessibilityRole="tablist" accessibilityLabel="What to change" c="flex-row flex-wrap gap-2">{tabs.map(k => <Btn key={k} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} c={`btn-small ${tab === k ? "on" : ""}`} onPress={() => { setTab(k); play("tap"); }}>{GROUPS[k].title}</Btn>)}</V>
    {tabs.filter(k => k === tab).map(k => { const g = GROUPS[k] as { title: string; names: Record<string, string> }; return <V key={k} c="gap-3"><H2>{g.title}</H2>{k === "frame" && <T c="text-sm text-muted">Earned by taking part in weekly quests that reach their goal. You have finished {done}. <Word onPress={() => go("/squad", "navigate")}>See this week's quests</Word></T>}
      <Grid cols={3} wide={5} gap={8}>{(PARTS[k] as readonly string[]).map(v => { const need = k === "frame" && v !== "none" ? FRAME_AT[v as keyof typeof FRAME_AT] : 0; const shut = need > done && (look[k] ?? "none") !== v; const on = (look[k] ?? "none") === v; return <Btn key={v} accessibilityRole="radio" accessibilityState={{ checked: on }} disabled={shut} onPress={() => save({ ...look, [k]: v })} c={`w-full flex-col gap-1 px-1 py-2 text-sm ${on ? "on" : ""}`}><Character still look={{ ...look, [k]: v }} size={60} /><T c="text-center">{g.names[v]}</T>{shut && <T c="text-xs font-normal">{need === 1 ? "1 quest" : `${need} quests`}</T>}</Btn>; })}</Grid></V>; })}</V>;
}
/** The character builder. Open to guests. */
export default function CharacterPage() {
  const { member } = useAuth();
  return <Screen at="/character" top="inner" title="Your character"><Page><V c="gap-3"><H1>Your character</H1><T>{member ? "Saved to your account, so it follows you to every device." : "Saved on this device. It moves into your account if you create one."} Tap or drag to say hello.</T></V><Builder /></Page></Screen>;
}
