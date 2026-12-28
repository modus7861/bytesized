import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { decayLine, pathLine } from "@bytesized/shared/copy/words";
import { play } from "../lib/sound";
import Character, { HOSTS } from "./Character";
import Icon from "./Icon";

/** Every path in one list, one tap from Home and Account. Picking one leads to the question that pauses the old path, so nothing switches by accident. */
export default function ChangePath({ className = "btn btn-small" }: { className?: string }) {
  const [open, setOpen] = useState(false); return <><button type="button" className={className} onClick={() => { play("tap"); setOpen(true); }}><Icon name="tracks" className="size-5" />Change path</button>{open && <Sheet onClose={() => setOpen(false)} />}</>;
}
function Sheet({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null); const nav = useNavigate(); const path = usePath(); const st = useStudy(); useEffect(() => { box.current?.showModal(); }, []);
  return <dialog ref={box} aria-labelledby="cp" onClose={onClose} onClick={e => { if (e.target === box.current) box.current?.close(); }} className="m-auto w-[min(94vw,30rem)] rounded-2xl border border-line bg-surface p-0 text-left text-ink backdrop:bg-rail/70 max-md:mb-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none"><div className="space-y-4 p-5"><div className="flex items-center justify-between gap-3"><h2 id="cp" className="heading">Change path</h2><button type="button" aria-label="Close" className="press grid size-11 place-items-center rounded-xl" onClick={() => box.current?.close()}><Icon name="close" /></button></div>
    <p className="text-sm text-muted">One path is active at a time. {path ? `Switching pauses ${nameOf(path)} and keeps its progress.` : "Pick one to start."}</p>
    <ul className="space-y-2">{TRACKS.map(x => { const t = st.tracks[x.code]; const on = x.code === path; const d = t && !on ? decayLine({ ...t, paused: t.paused ?? t.last }) : null; return <li key={x.code}><button type="button" aria-current={on || undefined} className={`card press flex min-h-16 w-full items-center gap-3 p-3 text-left ${on ? "on" : ""}`} onClick={() => { play("page"); box.current?.close(); if (!on) nav(`/paths?cert=${encodeURIComponent(x.code)}&switch=1`); }}><Character look={HOSTS[x.code].look} size={46} />
      <span className="min-w-0 flex-1"><b className="block font-display text-lg leading-tight">{x.name}</b><span className="text-sm text-muted">{pathLine(t, on)}</span></span>{on ? <span className="badge s-ok"><Icon name="mastered" className="size-4" />Active</span> : d ? <span className={`badge ${d.tone}`}><Icon name="clock" className="size-4" />{d.label}</span> : <Icon name="next" className="size-5 text-muted" />}</button></li>; })}</ul></div></dialog>;
}
