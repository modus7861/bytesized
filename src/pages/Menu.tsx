import { Link, useSearchParams } from "react-router-dom";
import CertTabs from "../components/CertTabs";
import Character, { HOSTS } from "../components/Character";
import Icon from "../components/Icon";
import Readiness from "../components/Readiness";
import { ListSkeleton } from "../components/Skeleton";
import { StageBadge } from "../components/Status";
import { KIND, TRACKS } from "../data/tracks";
import { useCatalog } from "../lib/useCatalog";
import { savePath, usePath } from "../lib/prefs";
import { play } from "../lib/sound";
import { useCert } from "../lib/useCert";
import { returnsIn, stageOf } from "../../shared/srs";

const DOT = { new: "border-edge bg-surface text-transparent", missed: "border-gumamela bg-gumamela text-white", learning: "border-primary bg-tint text-primary", due: "border-mangga bg-mangga text-on-fill", mastered: "border-kalamansi bg-kalamansi text-on-fill" };

/** The contents page of one certification: every incident on a line, with the next one opened up. Nothing is locked. */
export default function Menu() {
  const [params, setParams] = useSearchParams(); const cat = useCatalog(); const [cert, pick] = useCert(params.get("cert"));
  const path = usePath(); const t = TRACKS.find(x => x.code === cert)!; const host = HOSTS[cert]; const list = cat.track(cert); const next = cat.nextIn(cert); const back = encodeURIComponent(`/menu?cert=${encodeURIComponent(cert)}`);
  const to = (id: string) => `/drill?id=${encodeURIComponent(id)}&back=${back}`;
  return <main className="page"><h1 className="title">Tracks</h1>
    <CertTabs value={cert} onPick={c => { pick(c); setParams({ cert: c }, { replace: true }); }} />
    <section key={cert} className="motion-step space-y-5" aria-labelledby="track">
      <div className="space-y-3"><div className="flex items-center gap-4"><Character look={host.look} size={96} /><div className="min-w-0 space-y-1"><h2 id="track" className="heading">{t.name}</h2><p>{t.blurb}</p><p className="text-sm text-muted">Your host is {host.name}.</p></div></div>{cat.ready && <Readiness n={cat.stats[cert]} />}
        <Link className="link" to={`/guide?cert=${encodeURIComponent(cert)}`}><Icon name="book" className="size-5" />Field guide</Link> <Link className="link ml-4" to={`/paths?cert=${encodeURIComponent(cert)}`}>Exam outline</Link>
        {cert !== path && <button className="btn action" onClick={() => { savePath(cert); play("ready"); }}>Make this my path</button>}</div>
      {!cat.ready ? <ListSkeleton label="Loading incidents" /> : <ol className="relative">{list.map((s, i) => {
        const p = cat.progressOf(s.id); const stage = stageOf(p); const isNext = s.id === next?.id;
        return <li key={s.id} className="relative flex gap-3 pb-3">
          {i < list.length - 1 && <span aria-hidden className="absolute bottom-0 left-[15px] top-8 w-0.5 bg-line" />}
          <span aria-hidden className={`relative mt-3 grid size-8 shrink-0 place-items-center rounded-full border-2 ${isNext ? "border-primary bg-primary text-on-primary" : DOT[stage]}`}><Icon name={isNext ? "next" : stage === "new" ? "learning" : stage} className="size-4" /></span>
          {isNext ? <div className="card flex-1 space-y-3 border-primary p-4 md:p-5"><div><p className="text-sm font-bold text-primary">Next, 3 minutes</p><h3 className="heading">{s.title}</h3><p className="text-muted">{KIND[s.kind].label}</p></div>
              <Link className="btn btn-primary action" to={to(s.id)}>Start incident</Link></div>
            : <Link to={to(s.id)} className="flex min-h-14 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-2 py-2 md:hover:bg-surface"><span className="flex-1"><b className="block">{s.title}</b>
                <span className="text-sm text-muted">{KIND[s.kind].label}{p && stage !== "due" ? `, back ${returnsIn(p)}` : ""}</span></span><StageBadge stage={stage} /></Link>}</li>; })}</ol>}
      {cat.ready && list.length > 1 && <Link className="btn action" to={`/drill?cert=${encodeURIComponent(cert)}&back=${back}`}>Run all {list.length} in a row</Link>}
    </section></main>;
}
