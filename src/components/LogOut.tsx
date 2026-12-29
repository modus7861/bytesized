import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useLogOut } from "@bytesized/shared/app/logout";
import { play } from "../lib/sound";
import Icon from "./Icon";

/** Log out, in plain sight on every page except during practice. In the rail it is a row, and in the bar on top a small icon with its word. */
export default function LogOut({ rail }: { rail?: boolean }) {
  const { member, asking, ask, close, busy, text, out } = useLogOut(); if (!member) return null;
  return <><button type="button" onClick={() => { play("tap"); ask(); }} className={rail ? "rail-link w-full hover:bg-white/10" : "press inline-flex min-h-11 min-w-12 shrink-0 flex-col items-center justify-center rounded-xl px-1 text-xs font-bold"}><Icon name="logout" className={rail ? undefined : "size-5"} /><span className="whitespace-nowrap">Log out</span></button>{asking && <Ask onClose={close} busy={busy} text={text} out={out} />}</>;
}
function Ask({ onClose, busy, text, out }: { onClose: () => void; busy: boolean; text: string; out: () => Promise<void> }) {
  const box = useRef<HTMLDialogElement>(null); const nav = useNavigate(); useEffect(() => { box.current?.showModal(); }, []);
  return <dialog ref={box} aria-labelledby="lo" onClose={onClose} onCancel={e => { if (busy) e.preventDefault(); }} onClick={e => { if (e.target === box.current && !busy) box.current?.close(); }} className="m-auto w-[min(94vw,26rem)] rounded-2xl border border-line bg-surface p-0 text-left text-ink backdrop:bg-rail/70 max-md:mb-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none"><div className="space-y-4 p-5"><h2 id="lo" className="heading">Log out?</h2><p className="[overflow-wrap:anywhere]">{text}</p>
    <div className="grid grid-cols-2 gap-3"><button type="button" autoFocus disabled={busy} className="btn" onClick={() => box.current?.close()}>Cancel</button><button type="button" disabled={busy} className="btn btn-primary" onClick={() => void out().then(() => nav("/login", { replace: true }))}>{busy ? "Logging out" : "Log out"}</button></div></div></dialog>;
}
