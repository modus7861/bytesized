import { router, useLocalSearchParams } from "expo-router";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import { termsMet, termStrength } from "@bytesized/shared/campaign";
import { ENTRY_KIND, nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { FILTERS, frameworks, PAGE, search } from "@bytesized/shared/find";
import { isCert } from "@bytesized/shared/prefs";
import { refOf, type Entry } from "@bytesized/shared/study";
import { label } from "@bytesized/shared/text";
import type { Cert } from "@bytesized/shared/types";
import { Details, Select } from "~/parts/Controls";
import { Missing } from "~/parts/Downloads";
import Screen, { Spot, useScroller } from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Badge, StrengthBadge, TrackBadge } from "~/parts/Status";
import Term from "~/parts/Term";
import { useDownloads } from "~/platform/material";
import { Btn, Field, H1, H2, Icon, Link, Page, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** The terms of one exam at a time, plus the pointers of its outline. Two exams never share a shelf. Works offline. */
export default function Almanac() { return <Screen at="/almanac" top="main" bottom={false}><Shelf /></Screen>; }
type Params = { cert?: string; q?: string; kind?: string; term?: string };
function Shelf() {
  const path = usePath(); const params = useLocalSearchParams<Params>(); const cert: Cert = isCert(params.cert) ? params.cert as Cert : path ?? "CC"; const st = useStudy(cert); const [q, setQ] = useState(params.q ?? ""); const find = useDeferredValue(q.trim().toLowerCase()); const kind = params.kind ?? "all"; const { term } = params; const [show, setShow] = useState(PAGE); const { list: scroller, y } = useScroller(); const total = useDownloads().manifest.tracks.find(t => t.cert === cert)!.counts.terms;
  useEffect(() => { setQ(params.q ?? ""); }, [params.q]); useEffect(() => setShow(PAGE), [find, kind, cert]); useEffect(() => { if (term) scroller.current?.scrollTo({ y: 0, animated: false }); }, [term, scroller]);
  const put = (p: Params) => router.setParams({ term: undefined, q: q.trim() || undefined, ...p } as Record<string, string>); const set = (p: Params) => { play("tap"); put(p); }; const open = (e: Entry) => { play("page"); put({ term: e.id }); };
  const list = useMemo(() => search(st.lib, find, kind), [st.lib, find, kind]); const one = term ? st.terms.get(term) : undefined; const track = st.tracks[cert]; const met = new Set(track ? termsMet(track) : []); const parents = useMemo(() => frameworks(st.lib, find), [st.lib, find]); const held = st.lib.entries.length;
  const exam = <Select label="Exam" value={cert} options={TRACKS.map(t => [t.code, t.name] as const)} onPick={v => set({ cert: v === path ? undefined : v })} />; const kinds = <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>{FILTERS.map(([v, l]) => <Btn key={v} accessibilityState={{ selected: kind === v }} onPress={() => set({ kind: v === "all" ? undefined : v })} c={`btn-small ${kind === v ? "on" : ""}`}>{l}</Btn>)}</ScrollView>;
  if (!st.ready) return <Page wide><ListSkeleton label="Opening the Almanac" /></Page>; if (!held && kind !== "pointers") return <Missing cert={cert} what={`the ${nameOf(cert)} Almanac`} top={<><H1>Almanac</H1>{kinds}{exam}</>} />;
  const words = (es: Entry[]) => <V c="flex-row flex-wrap gap-x-4">{es.map(e => <Link key={e.id} onPress={() => open(e)}><T style={{ flexShrink: 1 }}>{e.term}</T></Link>)}</V>; const none = (text: string) => <V c="card p-5">{text}</V>;
  return <Page wide scroller={scroller} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }}><V c="gap-2"><H1>Almanac</H1><T>{held < total ? `${held} of ${total}` : String(held)} {nameOf(cert)} terms with what they look like in real life. {st.lib.reviewed.size ? "" : "First drafts, not yet checked by a human reviewer."}</T>{held < total && <T c="text-sm text-muted">The rest arrives when you are online, or when you download the whole exam.</T>}<TrackBadge cert={cert} /></V>
      <Spot id="search"><V><Field accessibilityLabel="Search the Almanac" c="pl-11" placeholder="Search a term, a port or a symptom" autoCorrect={false} returnKeyType="search" value={q} onChangeText={t => { setQ(t); if (term) router.setParams({ term: undefined } as unknown as Record<string, string>); }} /><View pointerEvents="none" style={{ position: "absolute", left: 12, top: 12 }}><Icon name="search" c="text-muted" /></View></V></Spot>{kinds}{exam}
      {one && <Reveal key={one.id} c="card gap-3 border-primary p-5"><V c="flex-row flex-wrap items-center gap-3"><H2 c="flex-1">{one.term}</H2><Badge tone="s-info" c="self-center">{ENTRY_KIND[one.kind]}</Badge></V><Term e={one} nearby={one.near.flatMap(i => st.terms.get(i) ?? [])} /><Link onPress={() => set({})}>Close</Link></Reveal>}
      {kind === "parents" ? <><T c="text-muted">Where each term sits in a bigger picture. A broad map to help you place ideas, not an official crosswalk.</T>{parents.map(([name, parts]) => <V key={name} c="gap-2"><H2 c="pt-2">{name}</H2>{parts.map(([part, es]) => <Details key={`${part}${!!find}`} start={!!find} head={<Row c="gap-2"><T c="flex-1 font-bold">{part}</T><T c="text-sm text-muted">{es.length} {es.length === 1 ? "term" : "terms"}</T></Row>}><V c="border-t border-line px-4 py-3">{words(es)}</V></Details>)}</V>)}{!parents.length && none("Nothing matches that. Try a shorter word.")}</>
        : kind === "pointers" ? <V c="gap-2"><H2 c="pt-2">{nameOf(cert)}</H2>{st.outlines[cert].domains.map(d => { const os = d.objectives.filter(o => !find || `${o.title} ${o.terms.join(" ")} ${d.name}`.toLowerCase().includes(find)); return !os.length ? null : <Details key={`${d.id}${!!find}`} start={!!find} head={<Row c="gap-2"><T c="flex-1 font-bold">{d.id}. {d.name}</T><T c="font-display text-lg font-bold">{d.weight}%</T></Row>}><V c="gap-3 border-t border-line p-4">{os.map(o => <V key={o.id}><T c="font-bold">{o.id} {o.title}</T><T c="text-sm text-muted">{label(o.terms.join(", "))}</T><V c="text-sm">{words(st.lib.entries.filter(e => e.at.includes(refOf(cert, o.id))).slice(0, 6))}</V></V>)}</V></Details>; })}</V>
        : <V c="gap-3"><T accessibilityLiveRegion="polite" c="text-sm text-muted">{list.length} {list.length === 1 ? "term" : "terms"}</T>{list.slice(0, show).map(e => <Details key={e.id} head={<V c="flex-row flex-wrap items-center gap-x-3 gap-y-1 py-1"><T c="font-bold">{e.term}</T><T c="text-sm text-muted">{ENTRY_KIND[e.kind]}</T>{track && met.has(e.id) && <StrengthBadge k={termStrength(track, e.id)} />}</V>}><V c="px-4 pb-4"><Term e={e} nearby={e.near.flatMap(i => st.terms.get(i) ?? [])} /></V></Details>)}
            {list.length > show && <Btn c="action" onPress={() => setShow(show + PAGE)}>Show more</Btn>}{!list.length && none("Nothing matches that. Try a shorter word, or a port number on its own.")}</V>}</Page>;
}
