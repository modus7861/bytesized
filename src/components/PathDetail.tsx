import type { Campaign } from "../../shared/campaign";
import type { Library } from "../../shared/compose";
import type { Pointers } from "../../shared/pointers";
import { refOf } from "../../shared/study";
import { label } from "../../shared/text";
import { KIND } from "../data/tracks";
import Icon from "./Icon";

/** What a campaign holds today, counted from the material itself. */
export function contents(lib: Library, k: Campaign) {
  const refs = new Set(k.levels.map(l => l.ref)); const on = (at?: string[]) => !!at?.some(a => refs.has(a)); const terms = lib.entries.filter(e => on(e.at));
  return { terms: terms.length, lessons: lib.lessons.filter(l => on(l.at)).length, questions: lib.questions.filter(q => q.cert_code === k.cert).length, checked: terms.filter(e => lib.reviewed.has(e.id)).length + lib.questions.filter(q => q.cert_code === k.cert && q.reviewed_by).length };
}
/** Everything about one exam: scope, format, pointers, and the campaign built on them. */
export default function PathDetail({ p, k, lib }: { p: Pointers; k: Campaign; lib: Library }) {
  const n = contents(lib, k); const fact = (k: string, v: string) => <div className="py-2 sm:flex sm:gap-4"><dt className="shrink-0 font-bold sm:w-32">{k}</dt><dd>{v}</dd></div>;
  return <div className="space-y-8"><p className="max-w-prose text-lg">{p.scope}</p>
    {p.notice && <p className="notice s-due"><Icon name="flag" className="mt-0.5 size-5" /><span><b>Before you book: </b>{p.notice}</span></p>}
    <section aria-labelledby="camp" className="space-y-3"><h3 id="camp" className="heading">The campaign</h3><ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">{([[k.total, "levels"], [k.total / 5, "Checkpoints"], [n.lessons, "lessons"], [n.terms, "Almanac terms"]] as const).map(([v, l]) => <li key={l} className="card p-3"><b className="block font-display text-3xl">{v}</b><span className="text-sm text-muted">{l}</span></li>)}</ul>
      <p className="max-w-prose">Each practice level asks 8 questions, one in each format, and each Checkpoint asks 10. They draw on {n.questions} questions written one by one, and on many more built from the lessons and the Almanac, so a replay is rarely the same twice.</p>
      <p className="notice s-info"><Icon name="flag" className="mt-0.5 size-5" /><span>{n.checked ? `${n.checked} of ${n.terms + n.questions} items have been checked by a human reviewer. The rest are drafts.` : "This material is a first draft. No human reviewer has signed it off yet, so check anything important against the official outline."}</span></p></section>
    <section aria-labelledby="exam" className="space-y-2"><h3 id="exam" className="heading">The exam</h3><dl className="divide-y divide-line">{fact("Exam", `${p.exam}. ${p.version}.`)}{fact("Questions", p.questions)}{fact("Length", p.length)}{fact("To pass", p.passing)}{fact("Experience", p.experience)}{fact("Pace", p.cadence)}</dl></section>
    <section aria-labelledby="fmt" className="space-y-2"><h3 id="fmt" className="heading">Question formats</h3><div className="grid gap-4 sm:grid-cols-2"><div><h4 className="font-bold">On the exam</h4><ul className="ml-5 list-disc">{p.formats.map(f => <li key={f}>{f}</li>)}</ul></div>
      <div><h4 className="font-bold">In ByteSized</h4><ul className="space-y-1">{Object.values(KIND).map(x => <li key={x.label} className="flex items-center gap-2"><Icon name={x.icon} className="size-5 text-primary" />{x.label}</li>)}</ul></div></div></section>
    <section aria-labelledby="dom" className="space-y-3"><h3 id="dom" className="heading">Domains and exam pointers</h3><ol className="space-y-2">{p.domains.map(d => { const lv = k.levels.filter(l => l.domain === d.id && !l.checkpoint).length;
      return <li key={d.id}><details className="card group"><summary className="min-h-14 cursor-pointer list-none p-4 [&::-webkit-details-marker]:hidden"><span className="flex items-start gap-3"><span className="flex-1"><b>{d.id}. {d.name}</b><span className="block text-sm text-muted">{d.objectives.length} objectives, {lv} practice levels</span></span><b className="font-display text-xl">{d.weight}%</b><Icon name="next" className="mt-1 size-5 text-muted transition-transform group-open:rotate-90" /></span>
          <span aria-hidden className="mt-3 block h-1.5 overflow-hidden rounded-full bg-line"><span className="progress rounded-full bg-cobalt" style={{ transform: `scaleX(${d.weight / 100})` }} /></span></summary>
        <ul className="space-y-3 border-t border-line p-4">{d.objectives.map(o => { const t = lib.entries.filter(e => e.at.includes(refOf(p.cert, o.id))).length; return <li key={o.id}><b>{o.id} {o.title}</b><p className="text-sm text-muted">{label(o.terms.join(", "))}{o.terms.length ? ". " : ""}{k.levels.some(l => l.ref === refOf(p.cert, o.id)) ? `${t} Almanac terms.` : "No levels yet. This objective waits for a reviewer that covers it."}</p></li>; })}</ul></details></li>; })}</ol>
      <p className="text-sm text-muted">Based on: {p.source}. <a className="font-bold text-primary underline underline-offset-2" href={p.link} rel="noreferrer">Official exam page</a></p></section></div>;
}
