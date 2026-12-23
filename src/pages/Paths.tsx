import { useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Buddy from "../components/Buddy";
import Character, { HOSTS } from "../components/Character";
import PathDetail from "../components/PathDetail";
import Icon from "../components/Icon";
import { pointersFor } from "../data/officialPointers";
import { TRACKS } from "../data/tracks";
import { savePath, usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import type { Cert } from "../../shared/types";

/** Choose what to study. One tap shows the whole exam, and one more starts it. */
export default function Paths() {
  const [params, setParams] = useSearchParams(); const nav = useNavigate(); const path = usePath(); const asked = params.get("cert"); const box = useRef<HTMLElement>(null);
  const open = (TRACKS.find(t => t.code === asked)?.code ?? null) as Cert | null; const shown = open ?? path ?? "CC"; const { value: p, preview } = pointersFor(shown); const host = HOSTS[shown];
  useEffect(() => { if (open && !matchMedia("(min-width: 1024px)").matches) box.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [open]);
  const start = () => { savePath(shown); play("ready"); nav("/home"); };
  return <main className="motion-page frame space-y-6 py-8 md:py-12"><div className="space-y-2"><h1 className="title">{path ? "Your exam path" : "Which exam are you taking?"}</h1><p>Pick one to focus on. You can switch at any time, and nothing is lost.</p></div>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start"><ul className="grid gap-3 sm:grid-cols-2 lg:sticky lg:top-6 lg:grid-cols-1">{TRACKS.map(t => { const on = t.code === shown && (!!open || !!path); const q = pointersFor(t.code).value;
        return <li key={t.code}><button aria-pressed={on} onClick={() => { play("tap"); setParams({ cert: t.code }, { replace: true }); }} className={`card press flex h-full w-full items-center gap-3 p-3 text-left ${on ? "on" : ""}`}><Character look={HOSTS[t.code].look} size={64} feat={on ? "hop" : null} />
          <span className="min-w-0 flex-1"><b className="block font-display text-xl leading-tight">{q.name}</b><span className="block text-sm text-muted">{q.exam === t.code ? q.version : q.exam}</span>{path === t.code && <span className="badge s-ok mt-1"><Icon name="mastered" className="size-4" />Active</span>}</span></button></li>; })}</ul>
      <section ref={box} key={shown} aria-labelledby="path" className="min-w-0 scroll-mt-4 space-y-6"><div className="motion-step flex items-center gap-4"><Buddy look={host.look} size={112} name={host.name} /><div className="min-w-0"><h2 id="path" className="title max-[379px]:text-3xl">{p.name}</h2><p className="mt-2">Your host is <b>{host.name}</b> the {host.animal}. {host.line}</p></div></div>
        {preview && <p className="notice s-info"><Icon name="flag" className="mt-0.5 size-5" /><span>Showing an outline imported on this device. <Link className="font-bold underline" to="/paths/import">Change it</Link></span></p>}
        <div className={`dock ${open || path ? "" : "max-md:hidden"} bg-surface md:!border-0 md:!bg-transparent`}><div className="p-4 md:p-0"><button className="btn btn-primary action" onClick={start}>{path === shown ? "Go to study" : path ? `Switch to ${p.name}` : `Start ${p.name}`}</button></div></div>
        <div className="motion-reveal"><PathDetail p={p} /></div><p><Link className="link text-sm" to="/paths/import">Import an updated outline</Link></p></section></div></main>;
}
