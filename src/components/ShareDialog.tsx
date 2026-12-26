import { useEffect, useRef, useState } from "react";
import { shareStats } from "../../shared/shareStats";
import type { Cert } from "../../shared/types";
import { nameOf } from "../data/tracks";
import { getEvents } from "../lib/bytesizedDb";
import { useAvatar } from "../lib/prefs";
import { download, drawCard, share, SIZES, snapshot, toFile, type Format, type Outcome, type Shape } from "../lib/shareCard";
import { useSquad } from "../lib/social";
import { play } from "../lib/sound";
import { trackOf, useStudy } from "../lib/study";
import Character from "./Character";
import Icon from "./Icon";
import { Signal } from "./Skeleton";

const SAID: Record<Outcome, string> = { shared: "Shared.", saved: "Saved to your downloads.", closed: "", hold: "Press and hold the image to save or share it." };
/** Preview, format and shape, then download or share. The name is the public handle or whatever the learner types, never the account's name or email. */
export default function ShareDialog({ cert, onClose }: { cert: Cert; onClose: () => void }) {
  const st = useStudy(); const look = useAvatar(); const { squad } = useSquad(); const box = useRef<HTMLDialogElement>(null); const canvas = useRef<HTMLCanvasElement>(null); const pose = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<string | null>(null); const [shape, setShape] = useState<Shape>("square"); const [format, setFormat] = useState<Format>("png"); const [qr, setQr] = useState(true); const [events, setEvents] = useState<{ finished_at: string }[]>([]); const [file, setFile] = useState<File | null>(null); const [said, setSaid] = useState(""); const [held, setHeld] = useState("");
  const name = typed ?? squad?.card?.handle ?? "ByteSized learner"; const k = st.campaigns[cert]; const t = trackOf(cert); const s = shareStats(k, t, events); const facts = JSON.stringify(s); const [W, H] = SIZES[shape];
  useEffect(() => { box.current?.showModal(); void getEvents().then(setEvents, () => {}); }, []);
  useEffect(() => { let on = true; setFile(null); setHeld(""); const wait = setTimeout(async () => { const svg = pose.current?.querySelector("svg"); const who = svg ? await snapshot(svg) : null; if (!on || !canvas.current) return;
      const page = document.createElement("canvas"); await drawCard(page, shape, { name: name.trim() || "ByteSized learner", cert: nameOf(cert), stats: JSON.parse(facts), qr }, who); if (!on || !canvas.current) return; canvas.current.width = page.width; canvas.current.height = page.height; canvas.current.getContext("2d")!.drawImage(page, 0, 0);
      const f = await toFile(page, format, `bytesized-${nameOf(cert).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}-${shape}`).catch(() => null); if (on) setFile(f); }, 60); return () => { on = false; clearTimeout(wait); }; }, [shape, format, qr, name, facts, cert, look]);
  useEffect(() => () => { if (held) URL.revokeObjectURL(held); }, [held]);
  const done = (o: Outcome) => { setSaid(SAID[o]); if (o === "hold" && file) setHeld(URL.createObjectURL(file)); if (o === "saved" || o === "shared") play("lock"); };
  const pick = <T extends string>(label: string, now: T, set: (v: T) => void, all: readonly (readonly [T, string])[]) => <div role="group" aria-label={label} className="grid grid-cols-2 gap-2">{all.map(([v, l]) => <button key={v} type="button" aria-pressed={now === v} onClick={() => { set(v); setSaid(""); play("tap"); }} className={`btn btn-small ${now === v ? "on" : ""}`}>{l}</button>)}</div>;
  const alt = `${name}, ${nameOf(cert)}: ${s.cleared} of ${s.total} levels cleared, ${s.checkpoints} Checkpoints passed, ${s.days} study days${s.accuracy === null ? "" : `, ${s.accuracy}% mastery accuracy`}${s.strongest ? `, strongest in ${s.strongest}` : ""}.`;
  return <dialog ref={box} aria-labelledby="share" onClose={onClose} onClick={e => { if (e.target === e.currentTarget) box.current?.close(); }} className="share m-auto w-[min(56rem,calc(100vw-1.5rem))] max-w-none overflow-y-auto rounded-xl border border-line bg-surface p-0 text-ink">
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2"><h2 id="share" className="heading">Share your progress</h2><button type="button" aria-label="Close" className="press grid size-12 place-items-center rounded-lg" onClick={() => box.current?.close()}><Icon name="close" /></button></div>
    <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_17rem]"><div className="relative h-[36dvh] min-h-56 rounded-lg bg-canvas md:h-[min(66dvh,34rem)]">{held ? <img src={held} alt={alt} className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain" /> : <canvas ref={canvas} width={W} height={H} role="img" aria-label={alt} className={`absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain transition-opacity ${file ? "" : "opacity-40"}`} />}{!file && !held && <span className="motion-late pointer-events-none absolute inset-0 grid place-items-center"><span className="signal-card"><Signal label="Drawing your card" /></span></span>}</div>
      <div className="space-y-4">{pick("Shape", shape, setShape, [["square", "Square"], ["story", "Story"]])}{pick("File type", format, setFormat, [["png", "PNG"], ["jpg", "JPG"]])}
        <div><label htmlFor="sn" className="mb-1 block text-sm font-bold">Name on the image</label><input id="sn" className="field" maxLength={24} autoComplete="off" spellCheck={false} value={name} onChange={e => { setTyped(e.target.value); setSaid(""); }} /></div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold"><input type="checkbox" checked={qr} onChange={e => setQr(e.target.checked)} className="size-6 accent-primary" />Add a QR code</label>
        <div className="grid gap-2"><button type="button" disabled={!file} className="btn btn-primary" onClick={() => file && done(download(file))}><Icon name="save" className="size-5" />Download</button><button type="button" disabled={!file} className="btn" onClick={async () => { if (!file) return; const sheet = !!navigator.canShare?.({ files: [file] }); const o = await share(file, "My ByteSized progress"); done(o); if (o === "saved" && !sheet) setSaid("Sharing is not available in this browser, so the image was downloaded."); }}><Icon name="share" className="size-5" />Share</button></div>
        <p role="status" className="min-h-10 text-sm text-muted">{said || "Made on your device. Nothing is uploaded."}</p></div></div>
    <div ref={pose} aria-hidden className="pointer-events-none absolute size-0 overflow-hidden opacity-0"><Character look={look} mood="proud" size={120} /></div></dialog>;
}
