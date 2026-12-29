import { Link } from "react-router-dom";
import { LETTER, sourceLabel, type Entry } from "@bytesized/shared/study";
import { ENTRY_KIND, nameOf } from "@bytesized/shared/copy/tracks";
import { usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import Icon from "./Icon";

/** The body of one almanac entry: meaning, a situation, the myth it is usually mixed up with, and where it sits: parent framework, lessons and source. */
export default function Term({ e, nearby }: { e: Entry; nearby?: Entry[] }) {
  const { campaigns, lib } = useStudy(LETTER[e.at[0][0]]); const path = usePath(); const lessons = e.at.flatMap(a => { const c = LETTER[a[0]]; const l = c === path ? campaigns[c].levels.find(x => x.ref === a && !x.checkpoint) : undefined; return l ? [{ n: l.n, title: lib.lessons.find(x => x.at.includes(a))?.title ?? l.title }] : []; });
  return <div className="space-y-3"><p>{e.is}</p><div className="rounded-lg border-l-4 border-cobalt bg-raised p-3"><p className="text-sm font-bold text-muted">What it looks like</p><p>{e.seen}</p></div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border-l-4 border-coral bg-raised p-3"><p className="text-sm font-bold text-miss">Myth</p><p>{e.myth}</p></div><div className="rounded-lg border-l-4 border-phosphor bg-raised p-3"><p className="text-sm font-bold text-ok">Reality</p><p>{e.truth}</p></div></div>
    {!!nearby?.length && <p className="text-sm text-muted">Easy to mix up with {nearby.map((n, i) => <span key={n.id}>{i ? ", " : ""}<Link className="font-bold text-primary underline underline-offset-2" to={`/almanac?cert=${encodeURIComponent(LETTER[n.at[0][0]])}&term=${n.id}`}>{n.term}</Link></span>)}.</p>}
    {!!lessons.length && <ul aria-label="Lessons" className="flex flex-wrap gap-2">{lessons.map(l => <li key={l.n}><Link className="btn btn-small" to={`/lesson/${l.n}`}><Icon name="cards" className="size-4 text-primary" />{l.title}</Link></li>)}</ul>}
    <dl className="text-sm text-muted">{([["Part of", e.up], ["On", [...new Set(e.at.map(a => `${nameOf(LETTER[a[0]])} ${a.slice(1)}`))].join(", ")], ["Based on", e.src.map(sourceLabel).join("; ")]] as const).map(([k, v]) => v && <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl></div>;
}
export const kindLabel = (e: Entry) => ENTRY_KIND[e.kind];
