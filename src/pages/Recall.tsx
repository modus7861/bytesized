import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { keyOf, minutes, newTrack, recallAfter, strength, touch, type Strength } from "../../shared/campaign";
import { levelEntries } from "../../shared/compose";
import { letterOf, type Entry } from "../../shared/study";
import type { Cert } from "../../shared/types";
import Icon from "../components/Icon";
import { ListSkeleton } from "../components/Skeleton";
import { STRENGTH, StrengthBadge } from "../components/Status";
import { nameOf } from "../data/tracks";
import { useShownPath } from "../lib/tour";
import { play } from "../lib/sound";
import { saveView, viewOf } from "../lib/drafts";
import { change, useStudy } from "../lib/study";

type Show = "due" | "cleared" | "all" | Strength; const PAGE = 24;
/** Two retention lists over the same terms: say the meaning, or name the situation. Honest self-marking sets when each one returns. */
export default function RecallPage() { const path = useShownPath(); return path ? <Lists key={path} cert={path} /> : <Navigate to="/paths" replace />; }

type Saved = { pick: Show | null; n: number; marked: Record<string, boolean>; open: string[] };
/** Waits for what is stored on the device, then shows the list the way it was left: filter, marks, flipped cards and all. */
function Lists({ cert }: { cert: Cert }) {
  const { ready } = useStudy(cert); const [params] = useSearchParams(); const list = `cards.${params.get("list") === "situations" ? "s" : "d"}.${Number(params.get("level")) || 0}`;
  return ready ? <Cards key={list} cert={cert} id={list} /> : <main className="page"><ListSkeleton label="Shuffling the cards" /></main>;
}
function Cards({ cert, id }: { cert: Cert; id: string }) {
  const [was] = useState(() => viewOf<Saved>(cert, id)); const [open, setOpen] = useState<string[]>(was.open ?? []); const st = useStudy(cert); const [params, setParams] = useSearchParams(); const situations = params.get("list") === "situations"; const key = (e: Entry) => keyOf(e.id, situations ? "situation" : "definition"); const only = st.campaigns[cert].levels[Number(params.get("level")) - 1]; const level = only && !only.checkpoint ? only : null; const t = st.tracks[cert] ?? newTrack(); const [pick, setPick] = useState<Show | null>(was.pick ?? null); const [n, setN] = useState(was.n ?? PAGE); const [marked, setMarked] = useState<Record<string, boolean>>(was.marked ?? {}); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } saveView(id, cert, { pick, n, marked, open }); }, [pick, n, marked, open, id, cert]);
  const all = useMemo(() => (level ? levelEntries(st.lib, level) : st.lib.entries.filter(e => e.at.some(a => a[0] === letterOf(cert)))), [st.lib, cert, level]); const reached = useMemo(() => new Set(st.campaigns[cert].levels.filter(l => !l.checkpoint && l.n <= t.cleared + 1).flatMap(l => levelEntries(st.lib, l)).map(e => e.id)), [st.lib, st.campaigns, cert, t.cleared]);
  const now = minutes(); const is = (e: Entry, s: Show) => { const r = t.recall[key(e)]; return s === "all" || (s === "due" ? !!r && r[1] <= now : s === "cleared" ? reached.has(e.id) : strength(r) === s); }; const count = (s: Show) => all.filter(e => is(e, s)).length;
  const show = pick ?? (all.some(e => is(e, "due") && !(e.id in marked)) ? "due" : level ? "all" : "cleared"); const list = all.filter(e => is(e, show) || e.id in marked); const mark = (e: Entry, right: boolean) => { play(right ? "correct" : "miss"); setPick(show); setMarked({ ...marked, [e.id]: right }); change(cert, x => ({ ...touch(x), recall: { ...x.recall, [key(e)]: recallAfter(x.recall[key(e)], right) } })); };
  const drill = list.slice(0, 8).map(key).join(","); const choices: [Show, string][] = [["due", "Due"], ["cleared", "Up to my level"], ["shaky", STRENGTH.shaky.label], ["learning", STRENGTH.learning.label], ["strong", STRENGTH.strong.label], ["all", "All"]];
  return <main className="page wide"><div className="space-y-2"><h1 className="title">Recall</h1><p className="max-w-prose">{nameOf(cert)}. Answer in your head first, then flip and mark yourself honestly. What you miss comes back in hours, what you know in days. {situations ? "Situations show transfer: can you spot it in real life?" : "Definitions show recall: can you say what it means?"}</p>{level && <p className="flex flex-wrap items-center gap-3"><b>Level {level.n}: {level.title}</b><Link className="link text-sm" to={`/recall${situations ? "?list=situations" : ""}`}>Show the whole path</Link></p>}</div>
    <div data-tour="lists" role="group" aria-label="List" className="grid max-w-md grid-cols-2 gap-2">{([[false, "Definitions"], [true, "Situations"]] as const).map(([v, l]) => <button key={l} aria-pressed={situations === v} onClick={() => { play("page"); setParams({ ...(v ? { list: "situations" } : {}), ...(level ? { level: String(level.n) } : {}) }, { replace: true }); }} className={`btn ${situations === v ? "on" : ""}`}>{l}</button>)}</div>
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Show">{choices.map(([v, l]) => <button key={v} aria-pressed={show === v} onClick={() => { play("tap"); setPick(v); setN(PAGE); setMarked({}); setOpen([]); }} className={`btn btn-small ${show === v ? "on" : ""}`}>{l} <span className="text-muted">{count(v)}</span></button>)}</div>
    {list.length ? <><Link className="btn btn-primary action" to={`/play?mode=recall&ids=${drill}`}><Icon name="bolt" className="size-5" />Quiz me on {Math.min(8, list.length)}</Link>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.slice(0, n).map(e => <Card key={`${e.id}${situations}`} e={e} situation={situations} k={strength(t.recall[key(e)])} open={open.includes(e.id)} onOpen={() => setOpen([...open, e.id])} done={marked[e.id]} onMark={r => mark(e, r)} />)}</ul>{list.length > n && <button className="btn action" onClick={() => setN(n + PAGE)}>Show more</button>}</>
      : <div className="card space-y-2 p-5"><p>{show === "due" ? "Nothing is due. That is spacing doing its job." : "No terms in this list yet."}</p><button className="link" onClick={() => setPick("all")}>Show all terms</button></div>}</main>;
}
function Card({ e, situation, k, done, open, onOpen, onMark }: { open: boolean; onOpen: () => void; e: Entry; situation: boolean; k: Strength; done?: boolean; onMark: (right: boolean) => void }) {
  return <li className="card flex flex-col gap-3 p-4"><div className="flex items-start justify-between gap-2"><p className="text-sm text-muted">{situation ? "What is going on here?" : "Say what it means"}</p><StrengthBadge k={k} /></div><p className={situation ? "text-lg" : "font-display text-2xl font-bold"}>{situation ? e.seen : e.term}</p>
    {open ? <div className="motion-reveal mt-auto space-y-3 border-t border-line pt-3">{situation && <p className="font-display text-2xl font-bold">{e.term}</p>}<p>{e.is}</p>{done === undefined ? <div className="grid grid-cols-2 gap-2"><button className="btn px-2" onClick={() => onMark(false)}><Icon name="missed" className="size-5 text-miss" />Not yet</button><button className="btn px-2" onClick={() => onMark(true)}><Icon name="mastered" className="size-5 text-ok" />Knew it</button></div> : <p role="status" className={`badge ${done ? "s-ok" : "s-due"}`}>{done ? "Kept. It comes back later." : "Back in about 6 hours."}</p>}</div>
      : <button className="btn mt-auto" aria-label={`Flip ${situation ? "this situation" : e.term}`} onClick={() => { play("page"); onOpen(); }}>Flip</button>}</li>;
}
