import { useEffect, useRef, useState } from "react";
import { getNote, onSynced, saveNote } from "@bytesized/shared/app/bytesizedDb";
import { onLeave } from "@bytesized/shared/app/drafts";
import { nameOf } from "@bytesized/shared/copy/tracks";
import type { Cert } from "@bytesized/shared/types";
import { Field, H2, T, V } from "~/ui/kit";

/** One private note per track. Saved on the device as you type, synced when signed in. Mount with key={cert}. */
export default function Notes({ cert }: { cert: Cert }) {
  const [body, setBody] = useState<string | null>(null); const [saved, setSaved] = useState(""); const pending = useRef<string | null>(null); const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const save = () => { clearTimeout(timer.current); if (pending.current === null) return; const b = pending.current; pending.current = null; saveNote(cert, b).then(() => setSaved("Saved."), () => setSaved("This device is blocking storage. Not saved.")); };
  useEffect(() => { let on = true; const load = () => getNote(cert).then(n => { if (on && pending.current === null) setBody(n?.body ?? ""); }, () => { if (on) setBody(b => b ?? ""); }); void load(); const off = onSynced(load); const leave = onLeave(save); return () => { on = false; off(); leave(); save(); }; }, [cert]); // never replaces text that is still being typed
  return <V c="card p-5"><H2>My {nameOf(cert)} notes</H2><T c="text-sm text-muted">Private to you. Works offline.</T><Field accessibilityLabel={`My ${nameOf(cert)} notes`} multiline editable={body !== null} maxLength={10000} c="mt-2 min-h-32" value={body ?? ""} onBlur={save} onChangeText={v => { setBody(v); setSaved(""); pending.current = v; clearTimeout(timer.current); timer.current = setTimeout(save, 300); }} /><T accessibilityLiveRegion="polite" c="min-h-5 text-sm">{saved}</T></V>;
}
