import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DECAY, health } from "@bytesized/shared/campaign";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "../components/Buddy";
import Character, { HOSTS } from "../components/Character";
import { decayLine } from "@bytesized/shared/copy/words";
import Icon from "../components/Icon";
import PathDetail from "../components/PathDetail";
import { Arc } from "../components/Status";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { useAuth } from "@bytesized/shared/app/auth";
import { intent, planParty, setIntent } from "@bytesized/shared/app/onboarding";
import { usePath } from "@bytesized/shared/app/prefs";
import { play } from "../lib/sound";
import { activate, pauseActive, useStudy } from "@bytesized/shared/app/study";

/** Choose what to study. One path is active at a time, so starting another always goes through a clear pause. */
export default function Paths() {
  const [params, setParams] = useSearchParams(); const nav = useNavigate(); const path = usePath(); const { member } = useAuth(); const st = useStudy(); const [ask, setAsk] = useState<"switch" | "pause" | "join" | null>(null); const asked = params.get("cert") ?? (path ? null : intent()); const box = useRef<HTMLElement>(null);
  const open = TRACKS.find(t => t.code === asked)?.code ?? null; const shown: Cert = open ?? path ?? "CC"; const p = st.outlines[shown]; const guide = HOSTS[shown]; const t = st.tracks[shown]; const shelf = TRACKS.filter(x => x.code !== path && st.tracks[x.code]);
  const locked = __ACCOUNT_REQUIRED__ && !member && !t; // progress already on this device stays usable
  useEffect(() => { const asks = params.has("switch") && !!open && !!path && open !== path; if (asks && locked) setIntent(open); setAsk(!asks ? null : locked ? "join" : "switch"); if (open && !matchMedia("(min-width: 1024px)").matches) box.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- asks once, when a path is picked
  const go = () => { if (!path) planParty(); setIntent(null); activate(shown); play("ready"); nav("/home"); };
  const start = () => { if (path === shown) return nav("/home"); if (locked) { play("tap"); setIntent(shown); return setAsk("join"); } if (path) { play("tap"); setAsk("switch"); } else go(); };
  const look = (c: Cert) => { play("page"); setParams({ cert: c }, { replace: true }); };
  const has = (st.tracks[shown]?.cleared ?? 0) > 0;
  return <main className="motion-page frame space-y-8 py-8 md:py-12"><div className="space-y-2"><h1 className="title">{path ? "Your paths" : "Which exam are you taking?"}</h1><p className="max-w-prose">One path is active at a time, so your attention stays in one place. Switching pauses the current one and keeps its progress on the shelf.</p></div>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start"><div className="space-y-6 lg:sticky lg:top-6"><ul data-tour="paths" className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{TRACKS.map(x => { const on = x.code === shown && (!!open || !!path); const k = st.campaigns[x.code]; const done = Math.min(k.total, st.tracks[x.code]?.cleared ?? 0);
        return <li key={x.code}><button aria-pressed={on} onClick={() => look(x.code)} className={`card press lift flex h-full w-full items-center gap-3 p-3 text-left ${on ? "on" : ""}`}><Arc value={done / k.total} size={72}><Character look={HOSTS[x.code].look} size={47} /></Arc>
          <span className="min-w-0 flex-1"><b className="block font-display text-xl leading-tight">{x.name}</b><span className="block text-sm text-muted">{st.outlines[x.code].exam}. {done ? `${done} of ${k.total} levels` : `${k.total} levels`}</span>
            {path === x.code ? <span className="badge s-ok mt-1"><Icon name="mastered" className="size-4" />Active</span> : st.tracks[x.code] && <span className="badge s-info mt-1"><Icon name="pause" className="size-4" />Paused</span>}</span></button></li>; })}</ul>
        {!!shelf.length && <section aria-labelledby="shelf" className="space-y-2"><h2 id="shelf" className="heading">Paused shelf</h2><ul className="card divide-y divide-line">{shelf.map(x => { const d = decayLine({ ...st.tracks[x.code]!, paused: st.tracks[x.code]!.paused ?? st.tracks[x.code]!.last }); return <li key={x.code} className="space-y-1 p-4"><div className="flex items-center justify-between gap-2"><b>{x.name}</b><span className={`badge ${d.tone}`}><Icon name="clock" className="size-4" />{d.label}</span></div><p className="text-sm text-muted">{d.text}</p><button className="link text-sm" onClick={() => look(x.code)}>Look at {x.name}</button></li>; })}</ul></section>}</div>
      <section ref={box} key={shown} aria-labelledby="path" className="min-w-0 scroll-mt-4 space-y-6"><div className="motion-step flex items-center gap-4"><Buddy look={guide.look} size={112} name={guide.name} /><div className="min-w-0"><h2 id="path" className="title max-[379px]:text-3xl">{p.name}</h2><p className="mt-2"><b>{guide.name}</b>, your {guide.what}. {guide.line}</p></div></div>
        {ask === "join" ? <section aria-labelledby="join" className="card motion-reveal space-y-4 border-primary p-5"><h3 id="join" className="heading">Sign up to start {nameOf(shown)}</h3><p>A free account keeps your levels safe and brings them to every device. We will bring you right back to {nameOf(shown)}.</p>
            <div className="flex flex-col gap-3 md:flex-row"><Link autoFocus className="btn btn-primary action" to="/signup" state={{ from: { pathname: "/paths", search: `?cert=${encodeURIComponent(shown)}` } }}>Sign up</Link><Link className="btn action" to="/login" state={{ from: { pathname: "/paths", search: `?cert=${encodeURIComponent(shown)}` } }}>Log in</Link><button className="btn action" onClick={() => setAsk(null)}>Keep looking</button></div></section>
          : ask && path ? <section aria-labelledby="ask" className="card motion-reveal space-y-4 border-amber p-5"><h3 id="ask" className="heading">{ask === "switch" ? `Pause ${nameOf(path)} to ${has ? "resume" : "start"} ${nameOf(shown)}?` : `Pause ${nameOf(path)}?`}</h3>
            <p>{nameOf(path)} moves to your paused shelf and keeps its {st.tracks[path]?.cleared ? `${st.tracks[path]!.cleared} cleared levels` : "progress"}. {(st.tracks[path]?.cleared ?? 0) >= 6 ? `It stays safe for ${DECAY.paused.exam} days. After that, a short Retention Exam decides whether you keep every level or go back one Checkpoint.` : "Nothing on it is at risk yet, so take your time."}</p>
            {ask === "switch" && t && health(t).state === "exam" && <p className="notice s-due"><Icon name="clock" className="mt-0.5 size-5" />{nameOf(shown)} has been away long enough to owe its own Retention Exam. You will see it first.</p>}
            <div className="flex flex-col gap-3 md:flex-row"><button autoFocus className="btn btn-primary action" onClick={() => { if (ask === "switch") go(); else { pauseActive(); play("page"); setAsk(null); } }}>{ask === "switch" ? "Pause and switch" : "Pause it"}</button><button className="btn action" onClick={() => setAsk(null)}>Stay on {nameOf(path)}</button></div></section>
          : <div className={`dock ${open || path ? "" : "max-md:hidden"} bg-surface md:!border-0 md:!bg-transparent`}><div className="flex flex-col gap-2 p-4 md:flex-row md:p-0"><button className="btn btn-primary action" onClick={start}>{path === shown ? "Go to study" : `${has ? "Resume" : "Start"} ${nameOf(shown)}`}</button>{path === shown && <button className="btn action" onClick={() => setAsk("pause")}><Icon name="pause" className="size-5" />Pause this path</button>}</div></div>}
        <div className="motion-reveal"><PathDetail p={p} k={st.campaigns[shown]} lib={st.libs[shown]} /></div></section></div></main>;
}
