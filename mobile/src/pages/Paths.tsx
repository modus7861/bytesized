import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking } from "react-native";
import { useAuth } from "@bytesized/shared/app/auth";
import { intent, planParty, setIntent } from "@bytesized/shared/app/onboarding";
import { usePath } from "@bytesized/shared/app/prefs";
import { activate, pauseActive, useStudy } from "@bytesized/shared/app/study";
import { DECAY, health, PASS, type Campaign } from "@bytesized/shared/campaign";
import { KIND, nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { decayLine } from "@bytesized/shared/copy/words";
import type { TrackPacks } from "@bytesized/shared/packs";
import type { Pointers } from "@bytesized/shared/pointers";
import { refOf } from "@bytesized/shared/study";
import { label } from "@bytesized/shared/text";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import Character, { HOSTS } from "~/parts/Character";
import { Bullets, Details, Word } from "~/parts/Controls";
import { SaveTrack } from "~/parts/Downloads";
import Screen, { Spot, useScroller } from "~/parts/Screen";
import { Arc, Badge, Notice } from "~/parts/Status";
import { platform } from "~/platform";
import { hasWhole, useDownloads } from "~/platform/material";
import { Bar, Btn, go, Grid, H1, H2, Icon, Link, Page, Press, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** Choose what to study. One path is active at a time, so starting another always goes through a clear pause. */
export default function Paths() { return <Shell />; }
function Shell() {
  const params = useLocalSearchParams<{ cert?: string; switch?: string }>(); const path = usePath(); const { member } = useAuth(); const st = useStudy(); const [ask, setAsk] = useState<"switch" | "pause" | "join" | null>(null); const asked = params.cert ?? (path ? null : intent());
  const open = TRACKS.find(t => t.code === asked)?.code ?? null; const shown: Cert = open ?? path ?? "CC"; const t = st.tracks[shown]; const has = (t?.cleared ?? 0) > 0;
  const locked = platform.accountRequired && !member && !t; // progress already on this device stays usable
  useEffect(() => { const asks = !!params.switch && !!open && !!path && open !== path; if (asks && locked) setIntent(open); setAsk(!asks ? null : locked ? "join" : "switch"); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- asks once, when a path is picked
  const begin = () => { if (!path) planParty(); setIntent(null); activate(shown); play("ready"); go("/home", "navigate"); };
  const start = () => { if (path === shown) return go("/home", "navigate"); if (locked) { play("tap"); setIntent(shown); return setAsk("join"); } if (path) { play("tap"); setAsk("switch"); } else begin(); };
  const from = `?from=${encodeURIComponent(`/paths?cert=${encodeURIComponent(shown)}`)}`;
  const dock = ask === "join" ? <V c="gap-3"><H2>Sign up to start {nameOf(shown)}</H2><T>A free account keeps your levels safe and brings them to every device. We will bring you right back to {nameOf(shown)}.</T><Btn c="btn-primary" to={`/signup${from}`}>Sign up</Btn><Grid cols={2} gap={8}><Btn to={`/login${from}`}>Log in</Btn><Btn onPress={() => setAsk(null)}>Keep looking</Btn></Grid></V>
    : ask && path ? <V c="gap-3"><H2>{ask === "switch" ? `Pause ${nameOf(path)} to ${has ? "resume" : "start"} ${nameOf(shown)}?` : `Pause ${nameOf(path)}?`}</H2>
      <T>{nameOf(path)} moves to your paused shelf and keeps its {st.tracks[path]?.cleared ? `${st.tracks[path]!.cleared} cleared levels` : "progress"}. {(st.tracks[path]?.cleared ?? 0) >= 6 ? `It stays safe for ${DECAY.paused.exam} days. After that, a short Retention Exam decides whether you keep every level or go back one Checkpoint.` : "Nothing on it is at risk yet, so take your time."}</T>
      {ask === "switch" && t && health(t).state === "exam" && <Notice tone="due">{nameOf(shown)} has been away long enough to owe its own Retention Exam. You will see it first.</Notice>}
      <Btn c="btn-primary" onPress={() => { if (ask === "switch") begin(); else { pauseActive(); play("page"); setAsk(null); } }}>{ask === "switch" ? "Pause and switch" : "Pause it"}</Btn><Btn onPress={() => setAsk(null)}>Stay on {nameOf(path)}</Btn></V>
    : open || path ? <V c="gap-2"><Btn c="btn-primary" onPress={start}>{path === shown ? "Go to study" : `${has ? "Resume" : "Start"} ${nameOf(shown)}`}</Btn>{path === shown && <Btn onPress={() => setAsk("pause")}><Icon name="pause" c="size-5" />Pause this path</Btn>}</V> : undefined;
  return <Screen at="/paths" top="public" dock={dock && <Reveal key={ask ?? "start"} kind="fade">{dock}</Reveal>}><Body shown={shown} open={open} path={path} st={st} /></Screen>;
}
function Body({ shown, open, path, st }: { shown: Cert; open: Cert | null; path: Cert | null; st: ReturnType<typeof useStudy> }) {
  const { list, y } = useScroller(); const [top, setTop] = useState(0); const guide = HOSTS[shown]; const p = st.outlines[shown]; const shelf = TRACKS.filter(x => x.code !== path && st.tracks[x.code]); const { manifest } = useDownloads(); const pack = manifest.tracks.find(t => t.cert === shown)!;
  const look = (c: Cert) => { play("page"); router.setParams({ cert: c }); if (top) setTimeout(() => list.current?.scrollTo({ y: top, animated: !platform.calm() }), 50); };
  return <Page scroller={list} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }} c="gap-8"><V c="gap-2"><H1>{path ? "Your paths" : "Which exam are you taking?"}</H1><T>One path is active at a time, so your attention stays in one place. Switching pauses the current one and keeps its progress on the shelf.</T></V>
    <Spot id="paths"><Grid cols={1} wide={2}>{TRACKS.map((x, i) => { const on = x.code === shown && (!!open || !!path); const k = st.campaigns[x.code]; const done = Math.min(k.total, st.tracks[x.code]?.cleared ?? 0); return <Reveal key={x.code} i={i}><Press accessibilityState={{ selected: on }} onPress={() => look(x.code)} c={`card flex-row items-center gap-3 p-3 ${on ? "on" : ""}`}><Arc value={done / k.total} size={72}><Character still look={HOSTS[x.code].look} size={47} /></Arc>
      <V c="flex-1 gap-1"><T c="font-display text-xl font-bold leading-tight">{x.name}</T><T c="text-sm text-muted">{st.outlines[x.code].exam}. {done ? `${done} of ${k.total} levels` : `${k.total} levels`}</T>{path === x.code ? <Badge tone="s-ok" icon="mastered">Active</Badge> : st.tracks[x.code] && <Badge tone="s-info" icon="pause">Paused</Badge>}</V></Press></Reveal>; })}</Grid></Spot>
    {!!shelf.length && <V c="gap-2"><H2>Paused shelf</H2><V c="card">{shelf.map((x, i) => { const t = st.tracks[x.code]!; const d = decayLine({ ...t, paused: t.paused ?? t.last }); return <V key={x.code} c={`gap-1 p-4 ${i ? "border-t border-line" : ""}`}><Row c="justify-between gap-2"><T c="font-bold">{x.name}</T><Badge tone={d.tone} icon="clock">{d.label}</Badge></Row><T c="text-sm text-muted">{d.text}</T><Link c="text-sm" onPress={() => look(x.code)}>Look at {x.name}</Link></V>; })}</V></V>}
    <V key={shown} onLayout={e => setTop(e.nativeEvent.layout.y)} c="gap-6"><Reveal c="flex-row items-center gap-4"><Buddy look={guide.look} size={112} name={guide.name} /><V c="flex-1 gap-2"><H1>{p.name}</H1><T><T c="font-bold">{guide.name}</T>, your {guide.what}. {guide.line}</T></V></Reveal><SaveTrack cert={shown} /><Detail p={p} k={st.campaigns[shown]} pack={pack} st={st} /></V></Page>;
}
/** Everything about one exam: scope, format, pointers, and the campaign built on them. Counts come from the list of downloads, so they are right before anything is on the phone. */
function Detail({ p, k, pack, st }: { p: Pointers; k: Campaign; pack: TrackPacks; st: ReturnType<typeof useStudy> }) {
  const n = pack.counts; const fact = (a: string, b: string) => <V key={a} c="border-b border-line py-2"><T c="font-bold">{a}</T><T>{b}</T></V>; const d = useDownloads(); const here = hasWhole(d, p.cert); const lib = st.libs[p.cert];
  return <V c="gap-8"><T c="text-lg">{p.scope}</T>{p.notice && <Notice tone="due" icon="flag"><T c="font-bold">Before you book: </T>{p.notice}</Notice>}
    <V c="gap-3"><H2>The campaign</H2><Grid cols={2} wide={4} gap={8}>{([[k.total, "levels"], [k.total / 5, "Checkpoints"], [n.lessons, "lessons"], [n.terms, "Almanac terms"]] as const).map(([v, l]) => <V key={l} c="card p-3"><T c="font-display text-3xl font-bold">{v}</T><T c="text-sm text-muted">{l}</T></V>)}</Grid>
      <T>Each practice level asks 8 questions, one in each format, and {PASS.level}% passes. Each Checkpoint asks 12, and {PASS.checkpoint}% passes. They draw on {n.questions} questions written one by one, and on many more built from the lessons and the Almanac, so a replay is rarely the same twice.</T><Notice tone="info" icon="flag">{n.checked ? `${n.checked} of ${n.terms + n.questions} items have been checked by a human reviewer. The rest are drafts.` : "This material is a first draft. No human reviewer has signed it off yet, so check anything important against the official outline."}</Notice></V>
    <V c="gap-2"><H2>The exam</H2><V>{[fact("Exam", `${p.exam}. ${p.version}.`), fact("Questions", p.questions), fact("Length", p.length), fact("To pass", p.passing), fact("Experience", p.experience), fact("Pace", p.cadence)]}</V></V>
    <V c="gap-4"><H2>Question formats</H2><Grid cols={1} wide={2} gap={16}><V c="gap-1"><T c="font-bold">On the exam</T><Bullets items={p.formats} /></V><V c="gap-1"><T c="font-bold">In ByteSized</T>{Object.values(KIND).map(x => <Row key={x.label} c="gap-2"><Icon name={x.icon} c="size-5 text-primary" /><T>{x.label}</T></Row>)}</V></Grid></V>
    <V c="gap-3"><H2>Domains and exam pointers</H2>{p.domains.map(dm => { const lv = k.levels.filter(l => l.domain === dm.id && !l.checkpoint).length; return <Details key={dm.id} head={<V c="gap-3 py-2"><Row c="items-start gap-3"><V c="flex-1"><T c="font-bold">{dm.id}. {dm.name}</T><T c="text-sm text-muted">{dm.objectives.length} objectives, {lv} practice levels</T></V><T c="font-display text-xl font-bold">{dm.weight}%</T></Row><Bar value={dm.weight / 100} tone="cobalt" c="h-1.5" /></V>}>
      <V c="gap-3 border-t border-line p-4">{dm.objectives.map(o => { const ref = refOf(p.cert, o.id); const t = here ? lib.entries.filter(e => e.at.includes(ref)).length : pack.termsAt[ref] ?? 0; return <V key={o.id}><T c="font-bold">{o.id} {o.title}</T><T c="text-sm text-muted">{label(o.terms.join(", "))}{o.terms.length ? ". " : ""}{k.levels.some(l => l.ref === ref) ? `${t} Almanac terms.` : "No levels yet. This objective waits for a reviewer that covers it."}</T></V>; })}</V></Details>; })}
      <T c="text-sm text-muted">Based on: {p.source}. <Word onPress={() => void Linking.openURL(p.link).catch(() => {})}>Official exam page</Word></T></V></V>;
}
