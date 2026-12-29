import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { saveView, viewOf } from "@bytesized/shared/app/drafts";
import { change, useStudy } from "@bytesized/shared/app/study";
import { useShownPath } from "@bytesized/shared/app/tour";
import { keyOf, newTrack, recallAfter, strength, touch, type Strength } from "@bytesized/shared/campaign";
import { levelEntries } from "@bytesized/shared/compose";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { CHOICES, inList, type Show } from "@bytesized/shared/find";
import { letterOf, type Entry } from "@bytesized/shared/study";
import type { Cert } from "@bytesized/shared/types";
import { Choice } from "~/parts/Controls";
import { Missing } from "~/parts/Downloads";
import Screen, { Spot, useScroller } from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Badge, StrengthBadge } from "~/parts/Status";
import { Btn, Grid, H1, Icon, Link, Page, Reveal, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

const PAGE = 24;
/** Two retention lists over the same terms: say the meaning, or name the situation. Honest self-marking sets when each one returns. */
export default function RecallPage() { const path = useShownPath(); return path ? <Screen at="/recall" top="main" bottom={false}><Lists key={path} cert={path} /></Screen> : <Redirect href="/paths" />; }
type Saved = { pick: Show | null; n: number; marked: Record<string, boolean>; open: string[] }; type Asked = { situations: boolean; at: number };
/** Waits for what is stored on the device, then shows the list the way it was left: filter, marks, flipped cards and all. */
function Lists({ cert }: { cert: Cert }) {
  const { ready, lib } = useStudy(cert); const p = useLocalSearchParams<{ list?: string; level?: string }>(); const situations = p.list === "situations"; const at = Number(p.level) || 0; const id = `cards.${situations ? "s" : "d"}.${at}`;
  return !ready ? <Page><ListSkeleton label="Shuffling the cards" /></Page> : lib.entries.length ? <Cards key={id} cert={cert} id={id} asked={{ situations, at }} /> : <Missing cert={cert} what="the cards" />;
}
const show = (a: Asked) => router.setParams({ list: a.situations ? "situations" : undefined, level: a.at ? String(a.at) : undefined } as Record<string, string>);
function Cards({ cert, id, asked }: { cert: Cert; id: string; asked: Asked }) {
  const { situations } = asked; const [was] = useState(() => viewOf<Saved>(cert, id)); const [open, setOpen] = useState<string[]>(was.open ?? []); const st = useStudy(cert); const { list: scroller, y } = useScroller(); const key = (e: Entry) => keyOf(e.id, situations ? "situation" : "definition"); const only = st.campaigns[cert].levels[asked.at - 1]; const level = only && !only.checkpoint ? only : null; const t = st.tracks[cert] ?? newTrack(); const [pick, setPick] = useState<Show | null>(was.pick ?? null); const [n, setN] = useState(was.n ?? PAGE); const [marked, setMarked] = useState<Record<string, boolean>>(was.marked ?? {}); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } saveView(id, cert, { pick, n, marked, open }); }, [pick, n, marked, open, id, cert]);
  const all = useMemo(() => (level ? levelEntries(st.lib, level) : st.lib.entries.filter(e => e.at.some(a => a[0] === letterOf(cert)))), [st.lib, cert, level]); const reached = useMemo(() => new Set(st.campaigns[cert].levels.filter(l => !l.checkpoint && l.n <= t.cleared + 1).flatMap(l => levelEntries(st.lib, l)).map(e => e.id)), [st.lib, st.campaigns, cert, t.cleared]);
  const is = (e: Entry, s: Show) => inList(t, e, s, situations, reached); const count = (s: Show) => all.filter(e => is(e, s)).length; const on = pick ?? (all.some(e => is(e, "due") && !(e.id in marked)) ? "due" : level ? "all" : "cleared"); const list = all.filter(e => is(e, on) || e.id in marked);
  const mark = (e: Entry, right: boolean) => { play(right ? "correct" : "miss"); setPick(on); setMarked({ ...marked, [e.id]: right }); change(cert, x => ({ ...touch(x), recall: { ...x.recall, [key(e)]: recallAfter(x.recall[key(e)], right) } })); }; const drill = list.slice(0, 8).map(key).join(",");
  return <Page wide scroller={scroller} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }}><V c="gap-2"><H1>Recall</H1><T>{nameOf(cert)}. Answer in your head first, then flip and mark yourself honestly. What you miss comes back in hours, what you know in days. {situations ? "Situations show transfer: can you spot it in real life?" : "Definitions show recall: can you say what it means?"}</T>{level && <V><T c="font-bold">Level {level.n}: {level.title}</T><Link c="text-sm" onPress={() => { play("page"); show({ situations, at: 0 }); }}>Show the whole path</Link></V>}</V>
    <Spot id="lists"><Choice label="List" value={situations ? "s" : "d"} options={[["d", "Definitions"], ["s", "Situations"]]} onPick={v => { play("page"); show({ situations: v === "s", at: level ? level.n : 0 }); }} /></Spot>
    <V accessibilityLabel="Show" c="flex-row flex-wrap gap-2">{CHOICES.map(([v, l]) => <Btn key={v} accessibilityState={{ selected: on === v }} onPress={() => { play("tap"); setPick(v); setN(PAGE); setMarked({}); setOpen([]); }} c={`btn-small ${on === v ? "on" : ""}`}>{l}<T c="text-muted">{count(v)}</T></Btn>)}</V>
    {list.length ? <><Btn c="btn-primary action" to={`/play?mode=recall&ids=${drill}`}><Icon name="bolt" c="size-5" />{`Quiz me on ${Math.min(8, list.length)}`}</Btn><Grid cols={1} wide={2}>{list.slice(0, n).map(e => <Card key={`${e.id}${situations}`} e={e} situation={situations} k={strength(t.recall[key(e)])} open={open.includes(e.id)} onOpen={() => setOpen([...open, e.id])} done={marked[e.id]} onMark={r => mark(e, r)} />)}</Grid>{list.length > n && <Btn c="action" onPress={() => setN(n + PAGE)}>Show more</Btn>}</>
      : <V c="card gap-2 p-5"><T>{on === "due" ? "Nothing is due. That is spacing doing its job." : "No terms in this list yet."}</T><Link onPress={() => setPick("all")}>Show all terms</Link></V>}</Page>;
}
function Card({ e, situation, k, done, open, onOpen, onMark }: { open: boolean; onOpen: () => void; e: Entry; situation: boolean; k: Strength; done?: boolean; onMark: (right: boolean) => void }) {
  const big = "font-display text-2xl font-bold"; return <V c="card grow gap-3 p-4"><V c="flex-row items-start justify-between gap-2"><T c="flex-1 text-sm text-muted">{situation ? "What is going on here?" : "Say what it means"}</T><StrengthBadge k={k} /></V><T c={situation ? "text-lg" : big}>{situation ? e.seen : e.term}</T>
    {open ? <Reveal kind="fade" c="gap-3 border-t border-line pt-3">{situation && <T c={big}>{e.term}</T>}<T>{e.is}</T>{done === undefined ? <Grid cols={2} gap={8}><Btn c="w-full px-2" onPress={() => onMark(false)}><Icon name="missed" c="size-5 text-miss" />Not yet</Btn><Btn c="w-full px-2" onPress={() => onMark(true)}><Icon name="mastered" c="size-5 text-ok" />Knew it</Btn></Grid> : <Badge tone={done ? "s-ok" : "s-due"}>{done ? "Kept. It comes back later." : "Back in about 6 hours."}</Badge>}</Reveal>
      : <Btn accessibilityLabel={`Flip ${situation ? "this situation" : e.term}`} onPress={() => { play("page"); onOpen(); }}>Flip</Btn>}</V>;
}
