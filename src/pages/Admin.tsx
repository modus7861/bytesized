import { useCallback, useEffect, useState } from "react";
import { Scenario } from "../../shared/schema";
import type { ScenarioRow } from "../../shared/types";
import { useAuth } from "../lib/auth";
import { sb } from "../lib/supabase";
import { btn } from "../data/tracks";

/** Content Studio. The database stamps who reviewed a scenario when it is published, so nothing here can fake a review. */
export default function Admin() {
  const { profile } = useAuth(); const staff = profile?.role === "admin" || profile?.role === "reviewer";
  const [rows, setRows] = useState<ScenarioRow[]>([]); const [text, setText] = useState(""); const [msg, setMsg] = useState(""); const [confirm, setConfirm] = useState("");
  const load = useCallback(async () => { const { data, error } = await sb.from("scenarios").select("*").order("updated_at", { ascending: false }); if (error) setMsg(error.message); else setRows(data as ScenarioRow[]); }, []);
  useEffect(() => { if (staff) void load(); }, [staff, load]);
  if (!staff) return <p className="p-6">{profile ? "The Content Studio is for admin and reviewer accounts." : "Checking access."}</p>;

  const save = async () => {
    let raw: unknown; try { raw = JSON.parse(text); } catch (e) { return setMsg(`Invalid JSON: ${(e as Error).message}`); }
    const out = [];
    for (const [i, r] of (Array.isArray(raw) ? raw : [raw]).entries()) {
      const v = Scenario.safeParse(r); if (!v.success) return setMsg(`Item ${i + 1}: ${v.error.issues.map(x => `${x.path.join(".")} ${x.message}`).join("; ")}`);
      const { id: _id, ...row } = v.data; out.push({ ...row, status: "draft" }); // publishing is a separate step, after someone has read it
    }
    const { error } = await sb.from("scenarios").upsert(out, { onConflict: "cert_code,slug" });
    setMsg(error ? error.message : `Saved ${out.length} as draft. Read each one, then publish.`); void load();
  };
  const setStatus = async (id: string, status: string) => { setConfirm(""); const { error } = await sb.from("scenarios").update({ status }).eq("id", id); setMsg(error ? error.message : `Marked ${status}.`); void load(); };
  const edit = ({ cert_code, slug, title, kind, payload }: ScenarioRow, copy = false) => { setText(JSON.stringify({ cert_code, slug: copy ? `${slug}-copy` : slug, title, kind, payload }, null, 2)); window.scrollTo(0, 0); };
  const exp = () => { const a = document.createElement("a"); const url = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" })); a.href = url; a.download = "scenarios.json"; a.click(); URL.revokeObjectURL(url); };
  const small = `${btn} text-sm`;
  return <main className="page"><h1 className="title">Content Studio</h1>
    <textarea className="field h-56 font-mono text-sm" value={text} onChange={e => setText(e.target.value)} placeholder="Paste one scenario or an array of scenarios as JSON" aria-label="Scenario JSON" />
    <div className="flex gap-2 flex-wrap"><button className={`${btn} btn-primary`} onClick={save}>Validate and save as draft</button><button className={`${btn}`} onClick={exp}>Export all</button></div>
    <p className="text-sm">Saving over a published scenario takes it back to draft until it is reviewed again.</p>
    {msg && <p role="status" className="card p-3">{msg}</p>}
    <ul className="divide-y divide-line card">{rows.map(r => <li key={r.id} className="p-3 space-y-2">
      <p><b>{r.cert_code}</b> {r.title} <span className="text-sm">({r.status}, version {r.version}, {r.reviewed_by ? "reviewed" : "not reviewed"})</span></p>
      <div className="flex gap-2 flex-wrap"><button className={small} onClick={() => edit(r)}>Edit</button><button className={small} onClick={() => edit(r, true)}>Clone</button>
        {r.status === "published" && r.reviewed_by ? <button className={small} onClick={() => setStatus(r.id, "draft")}>Unpublish</button>
          : confirm === r.id ? <button className={"btn on text-sm"} onClick={() => setStatus(r.id, "published")}>I checked the facts and answer. Publish</button>
          : <button className={small} onClick={() => setConfirm(r.id)}>{r.status === "published" ? "Sign off review" : "Publish"}</button>}
        {r.status !== "archived" && <button className={small} onClick={() => setStatus(r.id, "archived")}>Archive</button>}</div></li>)}</ul></main>;
}
