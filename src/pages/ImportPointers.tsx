import { useState } from "react";
import { Link } from "react-router-dom";
import { parsePointers, toMarkdown } from "../../shared/pointers";
import PathDetail from "../components/PathDetail";
import { Notice } from "../components/Status";
import { OFFICIAL_POINTERS, POINTER_FILES, previewPointers } from "../data/officialPointers";
import { TRACKS } from "../data/tracks";
import type { Cert } from "../../shared/types";

/** The import slot for official pointers. Checks and previews an outline here; committing the file is what publishes it. */
export default function ImportPointers() {
  const [text, setText] = useState(""); const [msg, setMsg] = useState(""); const r = text.trim() ? parsePointers(text) : null;
  const load = (c: Cert) => { setText(toMarkdown(OFFICIAL_POINTERS[c])); setMsg(""); };
  const download = () => { if (!r?.ok) return; const url = URL.createObjectURL(new Blob([toMarkdown(r.value)], { type: "text/markdown" })); const a = document.createElement("a"); a.href = url; a.download = POINTER_FILES[r.value.cert]; a.click(); URL.revokeObjectURL(url); };
  const use = (on: boolean) => { if (!r?.ok) return; setMsg(previewPointers(r.value.cert, on ? text : null) ? on ? "The Paths page on this device now shows this outline." : "Back to the published outline." : "This device is blocking storage."); };
  return <main className="motion-page frame space-y-6 py-8 md:py-12"><div className="space-y-2"><Link className="link" to="/paths">Back to paths</Link><h1 className="title">Import exam pointers</h1><p className="max-w-prose">Paste an outline as Markdown or JSON, or start from a current one. The preview shows what learners would see. Nothing changes for anyone else until the file is committed to <code className="tag">content/official-pointers</code>.</p></div>
    <div role="group" aria-label="Start from a current outline" className="grid grid-cols-4 gap-2 sm:max-w-md">{TRACKS.map(t => <button key={t.code} className="btn px-1" onClick={() => load(t.code)}>{t.code}</button>)}</div>
    <div className="space-y-2"><label className="block font-bold" htmlFor="ptr">Outline</label><textarea id="ptr" className="field h-72 font-mono text-sm" value={text} onChange={e => { setText(e.target.value); setMsg(""); }} />
      <label className="btn action cursor-pointer focus-within:outline focus-within:outline-2">Open a file<input type="file" accept=".md,.txt,.json" className="sr-only" onChange={e => { void e.target.files?.[0]?.text().then(setText); e.target.value = ""; }} /></label></div>
    {r && !r.ok && <Notice tone="miss" alert><b>Fix these first</b><ul className="ml-5 list-disc">{r.errors.slice(0, 8).map(e => <li key={e}>{e}</li>)}</ul></Notice>}
    {msg && <Notice tone="ok">{msg}</Notice>}
    {r?.ok && <><div className="flex flex-col gap-3 md:flex-row"><button className="btn btn-primary action" onClick={download}>Download {POINTER_FILES[r.value.cert]}</button><button className="btn action" onClick={() => use(true)}>Preview on this device</button><button className="btn action" onClick={() => use(false)}>Stop previewing</button></div>
      <section aria-label="Preview" className="card p-5"><h2 className="title mb-4">{r.value.name}</h2><PathDetail p={r.value} /></section></>}</main>;
}
