import { useCallback, useEffect, useState } from "react";
import { modelAnswer } from "../../shared/grade";
import { Scenario } from "../../shared/schema";
import type { ScenarioRow } from "../../shared/types";
import Drill from "../components/Drills";
import { StudioSkeleton } from "../components/Skeleton";
import { Notice, Sources } from "../components/Status";
import Character from "../components/Character";
import Icon from "../components/Icon";
import { KIND } from "../data/tracks";
import { useAuth } from "../lib/auth";
import { useAvatar } from "../lib/avatar";
import { sb } from "../lib/supabase";

const CHECKS = ["The answer is right, and every other choice is wrong", "The sources support the explanation", "It is original, not copied from a real exam"];
type State = "review" | "live" | "archived";
const stateOf = (r: ScenarioRow): State => r.status === "archived" ? "archived" : r.status === "published" && r.reviewed_by ? "live" : "review";
const BADGE = { review: ["Needs review", "due", "s-due"], live: ["Reviewed and live", "mastered", "s-ok"], archived: ["Archived", "close", "s-info"] } as const;

function Item({ r, onStatus, onEdit }: { r: ScenarioRow; onStatus: (id: string, status: string) => void; onEdit: (r: ScenarioRow, copy?: boolean) => void }) {
  const [open, setOpen] = useState(false); const [done, setDone] = useState<number[]>([]); const st = stateOf(r); const [label, icon, tone] = BADGE[st];
  return <li className="card"><button aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-16 w-full flex-wrap items-center gap-x-3 gap-y-2 p-4 text-left">
      <span className="min-w-0 flex-1 basis-48"><b className="block">{r.title}</b><span className="text-sm text-muted">{r.cert_code}, {KIND[r.kind].label.toLowerCase()}, version {r.version}{r.status === "draft" ? ", draft" : ""}</span></span>
      <span className={`badge ${tone}`}><Icon name={icon} className="size-4" />{label}</span></button>
    {open && <div className="motion-reveal space-y-4 border-t border-line p-4"><p className="text-lg">{r.payload.prompt}</p><Drill s={r} value={modelAnswer(r)} locked />
      <p>{r.payload.explanation}</p>{r.payload.refs?.length ? <Sources refs={r.payload.refs} /> : <p className="badge s-due"><Icon name="flag" className="size-4" />No sources listed</p>}
      {st !== "live" && <fieldset className="space-y-1"><legend className="font-bold">Before you sign off</legend>{CHECKS.map((c, i) => <label key={c} className="flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="size-6 shrink-0 accent-primary" checked={done.includes(i)} onChange={() => setDone(done.includes(i) ? done.filter(x => x !== i) : [...done, i])} />{c}</label>)}</fieldset>}
      <div className="flex flex-wrap items-center gap-2">{st !== "live" ? <button disabled={done.length < CHECKS.length} className="btn btn-primary action" onClick={() => onStatus(r.id, "published")}>Sign off and publish</button>
          : <button className="btn btn-small" onClick={() => onStatus(r.id, "draft")}>Unpublish</button>}
        <button className="btn btn-small" onClick={() => onEdit(r)}>Edit</button><button className="btn btn-small" onClick={() => onEdit(r, true)}>Duplicate</button>
        {st !== "archived" && <button className="btn btn-small ml-auto" onClick={() => onStatus(r.id, "archived")}>Archive</button>}</div></div>}</li>;
}

/** Content Studio. The database stamps who reviewed a scenario when it is published, so nothing here can fake a review. */
export default function Admin() {
  const { profile } = useAuth(); const staff = profile?.role === "admin" || profile?.role === "reviewer";
  const [rows, setRows] = useState<ScenarioRow[] | null>(null); const [tab, setTab] = useState<State>("review"); const [text, setText] = useState<string | null>(null); const [msg, setMsg] = useState<{ ok: boolean; t: string; approved?: boolean } | null>(null); const look = useAvatar();
  const load = useCallback(async () => { const { data, error } = await sb.from("scenarios").select("*").order("cert_code").order("title"); if (error) setMsg({ ok: false, t: error.message }); setRows(r => (data as ScenarioRow[] | null) ?? r ?? []); }, []);
  useEffect(() => { if (staff) void load(); }, [staff, load]);
  if (!profile) return <main className="page"><StudioSkeleton label="Checking access" /></main>;
  if (!staff) return <main className="page"><h1 className="title">Content Studio</h1><p>This area is for admin and reviewer accounts.</p></main>;

  const save = async () => {
    let raw: unknown; try { raw = JSON.parse(text ?? ""); } catch (e) { return setMsg({ ok: false, t: `Invalid JSON: ${(e as Error).message}` }); }
    const out = [];
    for (const [i, r] of (Array.isArray(raw) ? raw : [raw]).entries()) {
      const v = Scenario.safeParse(r); if (!v.success) return setMsg({ ok: false, t: `Item ${i + 1}: ${v.error.issues.map(x => `${x.path.join(".")} ${x.message}`).join("; ")}` });
      const { id: _id, ...row } = v.data; out.push({ ...row, status: "draft" }); // publishing is a separate step, after someone has read it
    }
    const { error } = await sb.from("scenarios").upsert(out, { onConflict: "cert_code,slug" });
    if (error) return setMsg({ ok: false, t: error.message });
    setMsg({ ok: true, t: `Saved ${out.length} as draft. Open each one to review it.` }); setText(null); setTab("review"); void load();
  };
  const setStatus = async (id: string, status: string) => { const { error } = await sb.from("scenarios").update({ status }).eq("id", id); setMsg(error ? { ok: false, t: error.message } : { ok: true, t: status === "published" ? "Signed off and live." : status === "archived" ? "Archived." : "Back to draft.", approved: status === "published" }); void load(); };
  const edit = ({ cert_code, slug, title, kind, payload }: ScenarioRow, copy = false) => { setText(JSON.stringify({ cert_code, slug: copy ? `${slug}-copy` : slug, title, kind, payload }, null, 2)); window.scrollTo(0, 0); };
  const exp = () => { const a = document.createElement("a"); const url = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" })); a.href = url; a.download = "scenarios.json"; a.click(); URL.revokeObjectURL(url); };
  const list = rows?.filter(r => stateOf(r) === tab);
  return <main className="page"><h1 className="title">Content Studio</h1>
    {text === null ? <div className="flex flex-wrap gap-2"><button className="btn btn-small" onClick={() => setText("")}>Add scenarios</button><button className="btn btn-small" onClick={exp}>Export all</button></div>
      : <section className="card motion-reveal space-y-3 p-4"><label className="block font-bold">Scenario JSON<textarea className="field mt-1 h-56 font-mono text-sm font-normal" value={text} onChange={e => setText(e.target.value)} placeholder="Paste one scenario or a list" /></label>
        <p className="text-sm text-muted">Saving over a live scenario takes it back to draft until it is reviewed again.</p>
        <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={save}>Check and save as draft</button><button className="btn" onClick={() => setText(null)}>Cancel</button></div></section>}
    {msg && <Notice tone={msg.ok ? "ok" : "miss"} alert={!msg.ok}><span className="flex items-center gap-3">{msg.t}{msg.approved && <Character look={look} mood="approved" size={72} />}</span></Notice>}
    <div role="group" aria-label="Show" className="grid grid-cols-3 gap-2">{([["review", "To review"], ["live", "Live"], ["archived", "Archived"]] as const).map(([k, l]) => <button key={k} aria-pressed={tab === k} className={`btn px-1 ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}{rows ? ` (${rows.filter(r => stateOf(r) === k).length})` : ""}</button>)}</div>
    {!list ? <StudioSkeleton label="Loading scenarios" /> : list.length ? <ul className="space-y-3">{list.map(r => <Item key={`${r.id}-${r.version}`} r={r} onStatus={setStatus} onEdit={edit} />)}</ul> : <p className="text-muted">{tab === "review" ? "Nothing is waiting for review." : tab === "live" ? "Nothing has been signed off yet." : "Nothing is archived."}</p>}</main>;
}
