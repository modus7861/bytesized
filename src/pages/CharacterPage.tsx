import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PARTS, type Avatar } from "../../shared/avatar";
import Buddy from "../components/Buddy";
import Character from "../components/Character";
import { useAuth } from "../lib/auth";
import { saveAvatar, useAvatar } from "../lib/prefs";
import { play } from "../lib/sound";

const GROUPS: { [K in keyof Avatar]: { title: string; names: Record<Avatar[K], string> } } = {
  kind: { title: "Animal", names: { tarsier: "Tarsier", pangolin: "Pangolin", aspin: "Aspin", civet: "Civet" } },
  tint: { title: "Hoodie", names: { ube: "Ube", kalamansi: "Kalamansi", mangga: "Mangga", gumamela: "Gumamela", dagat: "Dagat" } },
  face: { title: "Expression", names: { bright: "Bright", calm: "Calm", wink: "Wink", keen: "Keen" } },
  eyewear: { title: "Eyewear", names: { none: "None", glasses: "Glasses", visor: "Visor" } },
  gear: { title: "Gear", names: { none: "None", headset: "Headset", badge: "Field badge", cap: "Cap" } },
};
const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

/** The character builder. Each pick is saved on the device at once, and to the account when signed in. Open to guests. */
export default function CharacterPage() {
  const look = useAvatar(); const { user } = useAuth(); const nav = useNavigate(); const [n, setN] = useState(0);
  const save = (a: Avatar) => { saveAvatar(a); play("boop"); setN(n + 1); };
  return <main className="page md:max-w-5xl"><div className="space-y-3"><h1 className="title">Your character</h1><p>{user ? "Saved to your account, so it follows you to every device." : "Saved on this device. It moves into your account if you create one."}</p></div>
    <div className="space-y-6 lg:grid lg:grid-cols-[16rem_1fr] lg:items-start lg:gap-8 lg:space-y-0">
      <section aria-label="Preview" className="card flex flex-wrap items-center justify-center gap-4 p-5 lg:sticky lg:top-10 lg:flex-col"><div key={n} className={n ? "feat-hop" : ""}><Buddy look={look} size={160} name="your character" /></div>
        <p role="status" className="sr-only">{GROUPS.tint.names[look.tint]} {GROUPS.kind.names[look.kind]}</p>
        <div className="flex w-full gap-2 lg:flex-col"><button className="btn btn-primary flex-1 lg:flex-none" onClick={() => nav(-1)}>Done</button>
          <button className="btn flex-1 lg:flex-none" onClick={() => save({ kind: any(PARTS.kind), face: any(PARTS.face), eyewear: any(PARTS.eyewear), gear: any(PARTS.gear), tint: any(PARTS.tint) })}>Surprise me</button></div></section>
      <div className="space-y-6">{(Object.keys(GROUPS) as (keyof Avatar)[]).map(k => { const g = GROUPS[k] as { title: string; names: Record<string, string> };
        return <section key={k} aria-labelledby={`g-${k}`} className="space-y-3"><h2 id={`g-${k}`} className="heading">{g.title}</h2>
          <div role="group" aria-labelledby={`g-${k}`} className="grid grid-cols-3 gap-2 sm:grid-cols-5">{PARTS[k].map(v => <button key={v} aria-pressed={look[k] === v} onClick={() => save({ ...look, [k]: v })} className={`btn flex-col gap-1 px-1 py-2 text-sm ${look[k] === v ? "on" : ""}`}>
            <Character look={{ ...look, [k]: v }} size={k === "gear" || k === "tint" ? 64 : 44} />{g.names[v]}</button>)}</div></section>; })}</div></div></main>;
}
