import { SEED_SCENARIOS } from "../data/seedScenarios";
import type { Pointers } from "../../shared/pointers";
import Icon from "./Icon";

/** Everything about one exam, drawn only from its pointers. Also the preview on the import page. */
export default function PathDetail({ p }: { p: Pointers }) {
  const mine = SEED_SCENARIOS.filter(s => s.cert_code === p.cert); const fact = (k: string, v: string) => <div className="py-2 sm:flex sm:gap-4"><dt className="shrink-0 font-bold sm:w-32">{k}</dt><dd>{v}</dd></div>;
  return <div className="space-y-6"><p className="text-lg">{p.scope}</p>
    {p.notice && <p className="notice s-due"><Icon name="flag" className="mt-0.5 size-5" /><span><b>Before you book: </b>{p.notice}</span></p>}
    <section aria-labelledby="exam" className="space-y-2"><h3 id="exam" className="heading">The exam</h3><dl className="divide-y divide-line">{fact("Exam", `${p.exam}. ${p.version}.`)}{fact("Questions", p.questions)}{fact("Length", p.length)}{fact("To pass", p.passing)}{fact("Experience", p.experience)}</dl></section>
    <section aria-labelledby="fmt" className="space-y-2"><h3 id="fmt" className="heading">Question formats</h3><div className="grid gap-4 sm:grid-cols-2"><div><h4 className="font-bold">On the exam</h4><ul className="ml-5 list-disc">{p.formats.map(f => <li key={f}>{f}</li>)}</ul></div>
      <div><h4 className="font-bold">In ByteSized</h4><ul className="ml-5 list-disc"><li>Read a log and mark the evidence</li><li>Build a command from parts</li><li>Make a call from four options</li></ul></div></div></section>
    <section aria-labelledby="dom" className="space-y-3"><h3 id="dom" className="heading">Official domains</h3><ol className="space-y-2">{p.domains.map(d => { const n = mine.filter(s => d.practice.includes(s.payload.misconception_tag)).length;
      return <li key={d.id}><details className="card group"><summary className="min-h-14 cursor-pointer list-none p-4 [&::-webkit-details-marker]:hidden"><span className="flex items-start gap-3"><span className="flex-1"><b>{d.id}. {d.name}</b><span className="block text-sm text-muted">{d.objectives.length} objectives. {n ? `${n} practice ${n === 1 ? "incident" : "incidents"}.` : "No practice incidents yet."}</span></span><b className="font-display text-xl">{d.weight}%</b><Icon name="next" className="mt-1 size-5 text-muted transition-transform group-open:rotate-90" /></span>
          <span aria-hidden className="mt-3 block h-2 overflow-hidden rounded-full bg-line"><span className="progress rounded-full bg-primary" style={{ transform: `scaleX(${d.weight / 100})` }} /></span></summary>
        <ul className="space-y-3 border-t border-line p-4">{d.objectives.map(o => <li key={o.id}><b>{o.id}</b> {o.title}{o.terms.length > 0 && <span className="block text-sm text-muted">{o.terms.join(", ")}</span>}</li>)}</ul></details></li>; })}</ol></section>
    <section aria-labelledby="pace" className="space-y-1"><h3 id="pace" className="heading">A pace to try</h3><p>{p.cadence}. This is our suggestion, not an official figure. Use it alongside full study material, because ByteSized does not cover every objective.</p></section>
    <p className="text-sm text-muted">Objectives are summarized in our own words. Source: <a className="font-bold text-primary underline underline-offset-4" href={p.link} target="_blank" rel="noreferrer">{p.source}</a>.</p></div>;
}
