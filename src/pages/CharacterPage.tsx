import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { anyLook, PARTS, type Avatar } from "@bytesized/shared/avatar";
import { GROUPS, MOODS, SHOWS } from "@bytesized/shared/copy/words";
import Buddy from "../components/Buddy";
import Character, { type Act } from "../components/Character";
import { FRAME_AT } from "@bytesized/shared/social";
import { useSquad } from "@bytesized/shared/app/social";
import { useAuth } from "@bytesized/shared/app/auth";
import { saveAvatar, useAvatar } from "@bytesized/shared/app/prefs";
import { play, voice } from "../lib/sound";

/** Preview and parts. Each pick is saved on the device at once, and to the account when signed in. The welcome brings its own buttons. */
export function Builder({ actions }: { actions?: ReactNode }) {
  const look = useAvatar(); const nav = useNavigate(); const [n, setN] = useState(0); const [mood, setMood] = useState(0); const [show, setShow] = useState<Act>(); const [tab, setTab] = useState<keyof Avatar>("kind"); const reel = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => () => clearTimeout(reel.current), []); const { squad } = useSquad(); const done = squad?.finished ?? 0;
  const save = (a: Avatar) => { setShow(undefined); saveAvatar(a); voice(a.kind); setN(n + 1); };
  const perform = (a: Act) => { clearTimeout(reel.current); setShow(undefined); requestAnimationFrame(() => setShow(a)); play(a === "cheer" ? "correct" : a === "win" ? "mastered" : "perfect"); reel.current = setTimeout(() => setShow(undefined), a === "cheer" ? 1600 : 9000); };
  const tabs = (Object.keys(GROUPS) as (keyof Avatar)[]).filter(k => k !== "frame" || !actions);
  return <div className="space-y-6 lg:grid lg:grid-cols-[16rem_1fr] lg:items-start lg:gap-8 lg:space-y-0">
      <section aria-label="Preview" className="card flex flex-wrap items-center justify-center gap-4 p-5 lg:sticky lg:top-10 lg:flex-col"><div key={n} className={`pt-8 ${n ? "feat-hop" : ""}`}><Buddy look={look} mood={MOODS[mood][0]} act={show} size={176} name="your character" /></div>
        <div role="group" aria-label="Try a reaction" className="grid w-full grid-cols-3 gap-1">{MOODS.map(([m, l], i) => <button key={m} aria-pressed={mood === i} onClick={() => { setShow(undefined); setMood(i); play("tap"); }} className={`btn btn-small !px-1 text-xs ${mood === i ? "on" : ""}`}>{l}</button>)}</div>
        <div role="group" aria-label="Try a celebration" className="grid w-full grid-cols-3 gap-1">{SHOWS.map(([a, l]) => <button key={a} onClick={() => perform(a)} className="btn btn-small !px-1 text-xs">{l}</button>)}</div>
        <p role="status" className="sr-only">{GROUPS.tint.names[look.tint]} {GROUPS.kind.names[look.kind]}</p>
        <div className="flex w-full gap-2 lg:flex-col">{!actions && <button className="btn btn-primary flex-1 lg:flex-none" onClick={() => nav(-1)}>Done</button>}
          <button className="btn flex-1 lg:flex-none" onClick={() => save(anyLook(look))}>Surprise me</button></div>{actions && <div className="dock bg-surface lg:static lg:w-full lg:!border-0 lg:!bg-transparent"><div className="flex w-full flex-col gap-2 p-4 sm:flex-row lg:flex-col lg:p-0 [&>*]:flex-1">{actions}</div></div>}</section>
      <div className="space-y-6"><div role="group" aria-label="What to change" className="flex flex-wrap gap-2">{tabs.map(k => <button key={k} aria-pressed={tab === k} onClick={() => { setTab(k); play("tap"); }} className={`btn btn-small ${tab === k ? "on" : ""}`}>{GROUPS[k].title}</button>)}</div>
        {tabs.filter(k => k === tab).map(k => { const g = GROUPS[k] as { title: string; names: Record<string, string> };
        return <section key={k} aria-labelledby={`g-${k}`} className="space-y-3"><h2 id={`g-${k}`} className="heading">{g.title}</h2>{k === "frame" && <p className="text-sm text-muted">Earned by taking part in weekly quests that reach their goal. You have finished {done}. <Link className="font-bold text-primary underline underline-offset-4" to="/squad">See this week's quests</Link></p>}
          <div role="group" aria-labelledby={`g-${k}`} className="grid grid-cols-3 gap-2 sm:grid-cols-5">{PARTS[k].map(v => { const need = k === "frame" && v !== "none" ? FRAME_AT[v as keyof typeof FRAME_AT] : 0; const shut = need > done && (look[k] ?? "none") !== v; const on = (look[k] ?? "none") === v; return <button key={v} aria-pressed={on} disabled={shut} onClick={() => save({ ...look, [k]: v })} className={`btn flex-col gap-1 px-1 py-2 text-sm ${on ? "on" : ""}`}>
            <Character look={{ ...look, [k]: v }} size={60} />{g.names[v]}{shut && <span className="text-xs font-normal">{need === 1 ? "1 quest" : `${need} quests`}</span>}</button>; })}</div></section>; })}</div></div>;
}
/** The character builder. Open to guests. */
export default function CharacterPage() {
  const { member } = useAuth();
  return <main className="page wide"><div className="space-y-3"><h1 className="title">Your character</h1><p>{member ? "Saved to your account, so it follows you to every device." : "Saved on this device. It moves into your account if you create one."} Tap or drag to say hello.</p></div>
    <Builder /></main>;
}
