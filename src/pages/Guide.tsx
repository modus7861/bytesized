import { Link, useSearchParams } from "react-router-dom";
import CertTabs from "../components/CertTabs";
import Character, { HOSTS } from "../components/Character";
import { ListSkeleton } from "../components/Skeleton";
import { SampleBadge, Sources, StageBadge } from "../components/Status";
import { tagLabel } from "../data/tracks";
import { useCatalog } from "../lib/useCatalog";
import { useCert } from "../lib/useCert";
import { stageOf } from "../../shared/srs";

/** The learner's own field guide. An entry appears once its incident has been tried, so it never gives an answer away. */
export default function Guide() {
  const [params, setParams] = useSearchParams(); const cat = useCatalog(); const [cert, pick] = useCert(params.get("cert"));
  const all = cat.track(cert); const seen = all.filter(s => cat.progressOf(s.id)); const left = all.length - seen.length;
  return <main className="page"><div className="space-y-2"><Link className="link" to={`/menu?cert=${encodeURIComponent(cert)}`}>Back to {cert}</Link><div className="flex items-center gap-4"><Character look={HOSTS[cert].look} mood="focused" size={96} /><h1 className="title">Field guide</h1></div><p>The reasoning behind every incident you have tried, for a quick read before an exam.</p></div>
    <CertTabs value={cert} onPick={c => { pick(c); setParams({ cert: c }, { replace: true }); }} />
    {!cat.ready ? <ListSkeleton rows={3} label="Loading your field guide" /> : <>
      {seen.map(s => { const label = tagLabel(s.payload.misconception_tag); return <article key={s.id} className="space-y-2 border-t border-line pt-5">
        <h2 className="heading">{label[0].toUpperCase() + label.slice(1)}</h2><p className="flex flex-wrap items-center gap-2 text-sm text-muted">From {s.title}<StageBadge stage={stageOf(cat.progressOf(s.id))} />{!s.reviewed_by && <SampleBadge />}</p>
        <p className="max-w-prose">{s.payload.explanation}</p>{s.kind === "command" && <code className="card block break-words p-3 font-mono text-sm">{s.payload.answer.join(" ")}</code>}<Sources refs={s.payload.refs} /></article>; })}
      {left > 0 && <p className="border-t border-line pt-5 text-muted">{seen.length ? `${left} more ${left === 1 ? "entry appears" : "entries appear"} as you finish incidents.` : "Your guide is empty. Finish an incident in this track and its reasoning is kept here."}</p>}</>}
  </main>;
}
