import { Link, useSearchParams } from "react-router-dom";
import { KIND_LABEL, TRACKS } from "../data/tracks";
import { useCatalog } from "../lib/useCatalog";
import { useCert } from "../lib/useCert";

/** Choose a certification, then drill the whole track or pick a single incident. */
export default function Menu() {
  const [params] = useSearchParams(); const cat = useCatalog(); const [cert, pick] = useCert(params.get("cert"));
  const t = TRACKS.find(x => x.code === cert)!; const list = cat.queueFor(cert); const back = encodeURIComponent(`/menu?cert=${encodeURIComponent(cert)}`);
  return <main className="page"><h1 className="title">Tracks</h1>
    <div role="group" aria-label="Certification" className="grid grid-cols-4 gap-2">{TRACKS.map(x =>
      <button key={x.code} aria-pressed={x.code === cert} onClick={() => pick(x.code)} className={`btn px-1 ${x.code === cert ? "on" : ""}`}>{x.code}</button>)}</div>
    <section className="card overflow-hidden" aria-labelledby="track"><div className="p-4 text-white" style={{ background: t.color }}><h2 id="track" className="heading">{t.name}</h2><p>{t.blurb}</p></div>
      <div className="p-4"><Link className="btn btn-primary w-full sm:w-auto" to={`/drill?cert=${encodeURIComponent(cert)}&back=${back}`}>Drill this track ({list.length})</Link></div>
      <ul className="divide-y divide-line border-t border-line">{list.map(s => { const st = cat.statusOf(s.id); return <li key={s.id}>
        <Link to={`/drill?id=${encodeURIComponent(s.id)}&back=${back}`} className="flex min-h-14 items-center gap-3 px-4 py-2">
          <span className="flex-1"><b className="block">{s.title}</b><span className="text-sm text-muted">{KIND_LABEL[s.kind]}</span></span>
          <span className={`text-sm ${st === "Due" ? "on rounded-full px-3 py-0.5 font-bold" : "text-muted"}`}>{st}</span></Link></li>; })}</ul></section></main>;
}
