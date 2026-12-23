import { Link } from "react-router-dom";
import type { Entry } from "../../shared/study";
import { ENTRY_KIND } from "../data/tracks";

/** The body of one almanac entry: meaning, a situation, and the myth it is usually mixed up with. */
export default function Term({ e, nearby }: { e: Entry; nearby?: Entry[] }) {
  return <div className="space-y-3"><p>{e.is}</p><div className="rounded-lg border-l-4 border-cobalt bg-raised p-3"><p className="text-sm font-bold text-muted">What it looks like</p><p>{e.seen}</p></div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border-l-4 border-coral bg-raised p-3"><p className="text-sm font-bold text-miss">Myth</p><p>{e.myth}</p></div><div className="rounded-lg border-l-4 border-phosphor bg-raised p-3"><p className="text-sm font-bold text-ok">Reality</p><p>{e.truth}</p></div></div>
    {!!nearby?.length && <p className="text-sm text-muted">Easy to mix up with {nearby.map((n, i) => <span key={n.id}>{i ? ", " : ""}<Link className="font-bold text-primary underline underline-offset-2" to={`/almanac?term=${n.id}`}>{n.term}</Link></span>)}.</p>}</div>;
}
export const kindLabel = (e: Entry) => ENTRY_KIND[e.kind];
