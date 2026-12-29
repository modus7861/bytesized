import { useEffect, useRef, useState } from "react";
import type { Cert } from "@bytesized/shared/types";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { onLeave } from "@bytesized/shared/app/drafts";
import { getNote, onSynced, saveNote } from "@bytesized/shared/app/bytesizedDb";

/** One private note per track. Saved on the device as you type, synced when signed in. Mount with key={cert}. */
export default function Notes({ cert }: { cert: Cert }) {
  const [body, setBody] = useState<string | null>(null); const [saved, setSaved] = useState("");
  const pending = useRef<string | null>(null); const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const save = () => { clearTimeout(timer.current); if (pending.current === null) return; const b = pending.current; pending.current = null; saveNote(cert, b).then(() => setSaved("Saved."), () => setSaved("This device is blocking storage. Not saved.")); };
  useEffect(() => { let on = true; 
    const load = () => getNote(cert).then(n => { if (on && pending.current === null) setBody(n?.body ?? ""); }, () => { if (on) setBody(b => b ?? ""); });
    void load(); const off = onSynced(load); const leave = onLeave(save); // never replaces text that is still being typed
    return () => { on = false; off(); leave(); save(); };
   }, [cert]);
  return <section className="card p-5">
    <label htmlFor="note" className="heading">My {nameOf(cert)} notes</label><p className="text-sm text-muted">Private to you. Works offline.</p>
    <textarea id="note" disabled={body === null} maxLength={10000} className="field mt-2 min-h-32" value={body ?? ""} onBlur={save}
      onChange={e => { setBody(e.target.value); setSaved(""); pending.current = e.target.value; clearTimeout(timer.current); timer.current = setTimeout(save, 300); }} />
    <p className="text-sm min-h-5" aria-live="polite">{saved}</p></section>;
}
