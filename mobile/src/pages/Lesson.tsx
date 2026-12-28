import { Redirect, useLocalSearchParams } from "expo-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { onLeave, saveView, useRuns, viewOf } from "@bytesized/shared/app/drafts";
import { useStudy } from "@bytesized/shared/app/study";
import { touring, useShownPath } from "@bytesized/shared/app/tour";
import { health, isOpen, keyOf, LEG, needed, newTrack, PASS, strength } from "@bytesized/shared/campaign";
import { lessonAt, levelEntries, SIZE } from "@bytesized/shared/compose";
import { runKey, whereAt } from "@bytesized/shared/draft";
import { sourceLabel, type Lesson as LessonT } from "@bytesized/shared/study";
import { label } from "@bytesized/shared/text";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import { HOSTS } from "~/parts/Character";
import { Bullets, Details } from "~/parts/Controls";
import { Missing, SaveLevel } from "~/parts/Downloads";
import Screen, { Bubble, Spot, useScroller } from "~/parts/Screen";
import { LessonSkeleton } from "~/parts/Skeleton";
import { DraftBadge, StrengthBadge, TrackBadge } from "~/parts/Status";
import Term from "~/parts/Term";
import { Btn, go, Grid, H1, H2, Icon, type IconName, Page, Press, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** One page per level: the idea, how it flows, the trap, a worked example, the terms, then straight into practice. */
export default function Lesson() { const path = useShownPath(); const { n } = useLocalSearchParams<{ n: string }>(); return path ? <Shell key={`${path}${n}`} cert={path} n={Number(n)} /> : <Redirect href="/paths" />; }

/** Tapping a step holds it. */
function Flow({ l, at, setAt }: { l: LessonT; at: number | null; setAt: (n: number | null) => void }) {
  return <Grid cols={1} wide={l.ordered ? 1 : 2} gap={8}>{l.flow.map((f, i) => <Press key={f} accessibilityState={{ selected: at === i }} onPress={() => { setAt(at === i ? null : i); play("tap"); }} c={`card min-h-14 flex-row items-center gap-3 px-4 py-3 ${at === i ? "on" : ""}`}><V c="size-9 items-center justify-center rounded-lg bg-cobalt font-display text-lg font-bold text-on-cobalt">{l.ordered ? i + 1 : <Icon name="match" c="size-5" />}</V><T c="flex-1">{f}</T></Press>)}</Grid>;
}
type Place = { y: number; held: number | null; open: string[] };
/** Keeps the reader's place in a lesson: how far down, which step is held and which terms are open. */
function usePlace(cert: Cert, n: number, ready: boolean, list: ReturnType<typeof useScroller>) {
  const [p, setP] = useState<Place>({ y: 0, held: null, open: [] }); const now = useRef(p); now.current = p; const live = useRef(false); const id = `lesson.${n}`; const { y } = list; const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const save = useRef(() => { if (live.current && (y.current > 80 || now.current.open.length || now.current.held !== null || viewOf<Place>(cert, id).open)) saveView(id, cert, { ...now.current, y: Math.round(y.current) }); }).current;
  useEffect(() => { if (!ready || touring()) return; const was = viewOf<Place>(cert, id); if (was.open) setP({ y: was.y ?? 0, held: was.held ?? null, open: was.open }); const f = setTimeout(() => { if (was.y) list.list.current?.scrollTo({ y: was.y, animated: false }); live.current = true; }, 120); const off = onLeave(save); return () => { clearTimeout(f); clearTimeout(t.current); off(); save(); live.current = false; }; }, [cert, id, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (x: Partial<Place>) => { const next = { ...now.current, ...x }; now.current = next; setP(next); save(); };
  return { held: p.held, open: p.open, scrolled: (at: number) => { y.current = at; if (!live.current) return; clearTimeout(t.current); t.current = setTimeout(save, 400); }, setHeld: (held: number | null) => set({ held }), toggle: (e: string, on: boolean) => { if (now.current.open.includes(e) !== on) set({ open: on ? [...now.current.open, e] : now.current.open.filter(x => x !== e) }); } };
}
function Shell({ cert, n }: { cert: Cert; n: number }) {
  const st = useStudy(cert); const run = useRuns(cert).find(d => d.key === runKey(cert, n % LEG ? "level" : "checkpoint", n)); const l = st.campaigns[cert].levels[n - 1]; const t = st.tracks[cert] ?? newTrack(); if (st.ready && !l) return <Redirect href="/map" />;
  const at = `/lesson/${n}`; const blocked = health(t).state === "exam" && n > t.cleared; const open = isOpen(t, n) && !blocked; const word = l?.checkpoint ? "Start the Checkpoint" : n <= t.cleared ? "Practice again" : "Start practice"; const here = !!l && (l.checkpoint ? levelEntries(st.lib, st.campaigns[cert].levels[n - 2]).length > 0 : !!lessonAt(st.lib, l.ref) || levelEntries(st.lib, l).length > 0);
  const dock = <Spot id="practice">{open ? <Btn c="btn-primary" onPress={() => { play("ready"); go(`/play?mode=level&n=${n}`); }}><Icon name="bolt" c="size-5" />{run ? `Resume at question ${whereAt(run)} of ${run.questions.length}` : word}</Btn> : <Btn to={blocked ? "/play?mode=retention" : `/lesson/${t.cleared + 1}`}>{blocked ? "Take the Retention Exam first" : `Locked. Go to level ${t.cleared + 1}`}</Btn>}</Spot>;
  return <Screen at={at} top="inner" title={l?.checkpoint ? l.title : `Level ${n}`} dock={st.ready && here ? dock : undefined}>{!st.ready ? <Page><LessonSkeleton /></Page> : here ? <Body cert={cert} n={n} st={st} /> : <Missing cert={cert} n={n} what={`level ${n}`} />}</Screen>;
}
const Block = ({ icon, tone, side, title, children }: { icon: IconName; tone: string; side: string; title: string; children: ReactNode }) => <V c={`card gap-2 border-l-4 ${side} p-5`}><Row c="gap-2"><Icon name={icon} c={tone} /><H2 c="flex-1">{title}</H2></Row>{children}</V>;
function Body({ cert, n, st }: { cert: Cert; n: number; st: ReturnType<typeof useStudy> }) {
  const list = useScroller(); const { held, open: shown, setHeld, toggle, scrolled } = usePlace(cert, n, st.ready, list); const k = st.campaigns[cert]; const l = k.levels[n - 1]; const t = st.tracks[cert] ?? newTrack(); const guide = HOSTS[cert]; const scroll = { scroller: list.list, onScroll: (e: { nativeEvent: { contentOffset: { y: number } } }) => scrolled(e.nativeEvent.contentOffset.y) };
  if (l.checkpoint) { const covered = k.levels.filter(x => !x.checkpoint && x.n < n && x.n > n - LEG); const skip = n > t.cleared + 1; return <Page {...scroll}><H1>{l.title}</H1>
    <V c="flex-row items-end gap-3"><Buddy look={guide.look} mood="skeptical" size={112} name={guide.name} /><Bubble>{skip ? "Confident? Good. Prove it and skip the walk." : "Everything from this stretch, mixed together. Take your time."}</Bubble></V>
    <V c="card gap-3 p-5"><H2>What it covers</H2>{covered.map(x => <V key={x.n} c="flex-row items-start gap-3"><Icon name={x.n <= t.cleared ? "mastered" : "new"} c={`size-5 ${x.n <= t.cleared ? "text-ok" : "text-muted"}`} /><V c="flex-1"><T>Level {x.n}: {x.title}{x.parts > 1 ? `, part ${x.part}` : ""}</T><T c="text-sm text-muted">{n > LEG ? "2 questions" : "2 or 3 questions"}, on ideas like {levelEntries(st.lib, x).slice(0, 3).map(e => e.term).join(", ")}</T></V></V>)}{n > LEG && <T c="text-sm text-muted">Plus two questions from the stretch before.</T>}</V>
    <V c="card gap-2 p-5"><H2>In one line each</H2><Bullets items={[...new Set(covered.map(x => x.ref))].flatMap(r => lessonAt(st.lib, r) ?? []).map(x => <T key={x.id}><T c="font-bold">{x.title}.</T> {x.model}</T>)} /></V>
    <V c="card gap-2 p-5"><H2>The deal</H2><Bullets items={[`${SIZE.checkpoint} questions across all eight formats. ${needed("checkpoint", SIZE.checkpoint)} right is a pass, which is ${PASS.checkpoint}%.`, ...(skip ? [`Pass and levels ${t.cleared + 1} to ${n - 1} are credited. You can replay any of them later.`] : []), "If you miss, nothing is lost. Try again whenever you like, with a new mix."]} /></V><SaveLevel cert={cert} n={n} /></Page>; }
  const lesson = lessonAt(st.lib, l.ref); const terms = levelEntries(st.lib, l); const o = st.outlines[cert].domains.flatMap(d => d.objectives).find(x => x.id === l.objective)!; const points = lesson?.points ?? []; const from = (l.part - 1) * 3; const takeaways = l.parts === 1 || points.length <= 3 ? points : [0, 1, 2].map(i => points[(from + i) % points.length]); const traps = terms.slice(0, 3); // each part leads with other takeaways and its own traps
  const checked = lesson && st.lib.reviewed.has(lesson.id); const tag = (k: "Recall" | "Transfer", s: ReturnType<typeof strength>) => <Row c="gap-1 text-sm text-muted"><T>{k}</T><StrengthBadge k={s} /></Row>;
  return <Page wide {...scroll} c="gap-8"><V><T c="text-sm text-muted">Level {n}. Objective {l.objective}{l.parts > 1 ? `, part ${l.part} of ${l.parts}` : ""}</T><H1 c="mt-1">{lesson?.title ?? l.title}</H1><V c="mt-3 flex-row flex-wrap gap-2">{!checked && <DraftBadge />}<TrackBadge cert={cert} src={lesson?.src} /></V></V>
    {lesson ? <><Spot id="model"><Reveal c="gap-3"><H2>The mental model</H2><V c="flex-row items-end gap-3"><Buddy look={guide.look} size={96} name={guide.name} /><Bubble c="text-lg">{lesson.model}</Bubble></V></Reveal></Spot>
      <Reveal i={1} c="gap-3"><H2>{lesson.ordered ? "How it flows" : "The moving parts"}</H2><Flow l={lesson} at={held} setAt={setHeld} /></Reveal>
      <Reveal i={2}><Block icon="flag" tone="text-miss" side="border-l-coral" title="Common traps"><T>{lesson.trap}</T><V c="gap-2 border-t border-line pt-3">{traps.map(e => <T key={e.id}><T c="font-bold">{e.term}.</T> <T c="text-muted">People say: {e.myth}</T> {e.truth}</T>)}</V></Block></Reveal>
      {!!takeaways.length && <Reveal i={3}><Block icon="mastered" tone="text-primary" side="border-l-cobalt" title="Takeaways"><Bullets items={takeaways} /></Block></Reveal>}
      <Reveal i={4}><Block icon="bolt" tone="text-ok" side="border-l-phosphor" title="Worked example"><T>{lesson.example}</T></Block></Reveal></> : <V c="card p-5">This objective has no lesson yet. The terms below are what the questions use.</V>}
    <V c="gap-3"><H2>Definition and situation pairs</H2><T c="text-muted">Recall is saying what a term means. Transfer is spotting it in real life. Both are tracked here, each on its own clock.</T><V c="flex-row flex-wrap gap-2"><Btn c="btn-small" to={`/recall?level=${n}`}><Icon name="cards" c="size-4 text-primary" />Drill the definitions</Btn><Btn c="btn-small" to={`/recall?level=${n}&list=situations`}><Icon name="map" c="size-4 text-primary" />Drill the situations</Btn></V>
      <V c="gap-2">{terms.map(e => <Details key={e.id} open={shown.includes(e.id)} onToggle={on => toggle(e.id, on)} head={<V c="gap-1 py-1"><T c="font-bold">{e.term}</T><V c="flex-row flex-wrap gap-x-3 gap-y-1">{tag("Recall", strength(t.recall[e.id]))}{tag("Transfer", strength(t.recall[keyOf(e.id, "situation")]))}</V></V>}><V c="px-4 pb-4"><Term e={e} nearby={e.near.flatMap(i => st.terms.get(i) ?? [])} /></V></Details>)}</V></V>
    <SaveLevel cert={cert} n={n} /><V c="card gap-3 p-5"><H2>Exam pointers</H2><T c="text-sm text-muted">Topics to know for {o.id}.</T><V c="flex-row flex-wrap gap-2">{o.terms.map(x => <Press key={x} accessibilityRole="link" c="badge s-info min-h-11" onPress={() => { play("page"); go(`/almanac?q=${encodeURIComponent(x)}`); }}><T style={{ flexShrink: 1 }}>{label(x)}</T></Press>)}</V></V>
    <V c="gap-1"><T c="text-sm text-muted">Practice is {SIZE.level} questions, one in each format. {needed("level", SIZE.level)} right clears the level, which is {PASS.level}%.</T>{lesson?.src && <T c="text-sm text-muted">Based on: {lesson.src.map(sourceLabel).join("; ")}.</T>}</V></Page>;
}
