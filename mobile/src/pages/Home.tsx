import { Redirect, useFocusEffect } from "expo-router";
import { memo, Profiler, useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useAuth } from "@bytesized/shared/app/auth";
import { takeParty } from "@bytesized/shared/app/onboarding";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { refresher } from "@bytesized/shared/app/session";
import { useSquad } from "@bytesized/shared/app/social";
import { nextIncident, useStudy } from "@bytesized/shared/app/study";
import { useShownPath } from "@bytesized/shared/app/tour";
import { dueIds, health, newTrack, nextCheckpoint, termsMet, termStrength, type Campaign, type Track } from "@bytesized/shared/campaign";
import { lessonAt } from "@bytesized/shared/compose";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { hub } from "@bytesized/shared/copy/words";
import { isCert } from "@bytesized/shared/prefs";
import { questTitle } from "@bytesized/shared/social";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import { HOSTS } from "~/parts/Character";
import ChangePath from "~/parts/ChangePath";
import { Word } from "~/parts/Controls";
import Decay from "~/parts/Decay";
import { PackBadge } from "~/parts/Downloads";
import Resume from "~/parts/Resume";
import Screen, { Spot, useScroller, useSyncWith } from "~/parts/Screen";
import ShareProgress from "~/parts/ShareProgress";
import StreakCard, { StreakBadge } from "~/parts/Streak";
import { CardSkeleton, ListSkeleton } from "~/parts/Skeleton";
import { Arc, Badge, Burst } from "~/parts/Status";
import TelemetryChoice from "~/parts/TelemetryChoice";
import { hasUpdate, levelPackState, useDownloadsWith } from "~/platform/material";
import { slow } from "~/platform/trace";
import { Bar, Btn, Field, go, Grid, H1, H2, Icon, type IconName, Link, Page, Press, Reveal, Row, T, useEnv, V } from "~/ui/kit";
import { useLater } from "~/ui/rest";
import { play } from "~/ui/sound";

let pinged = false; // the decay or refresher cue plays once a visit
/** Study starts here. With no path active, choosing one comes first. */
export default function Home() {
  const { ready, member, user } = useAuth(); const path = useShownPath(); const [waited, setWaited] = useState(false); useEffect(() => { const t = setTimeout(() => setWaited(true), 4000); return () => clearTimeout(t); }, []);
  if (path) return <Screen at="/home" top="main" bottom={false}><Hub key={path} cert={path} /></Screen>;
  if (!member) return <Redirect href="/" />; // nothing to study yet, so start at the intro
  if (!waited && (!ready || isCert(user?.user_metadata?.path))) return <Screen at="/home" top="main" bottom={false}><Page><ListSkeleton rows={3} label="Opening your path" /></Page></Screen>; // the account knows the path and is about to say so
  return <Redirect href="/paths" />;
}

const Tile = ({ to, icon, title, text, tone = "text-primary" }: { to: string; icon: IconName; title: string; text: string; tone?: string }) => <Press accessibilityRole="link" onPress={() => { play("page"); go(to); }} c="card min-h-20 flex-row items-center gap-4 p-4"><Icon name={icon} c={`size-8 ${tone}`} /><V c="flex-1"><T c="font-display text-lg font-bold leading-tight">{title}</T><T c="text-sm text-muted">{text}</T></V><Icon name="next" c="size-5 text-muted" /></Press>;

/** The learner's character and what it has to say. It hears about syncing on its own, so a sync never draws the whole page again. */
const Greeting = memo(function Greeting({ cert, t, k, deck, party, titleOf }: { cert: Cert; t: Track; k: Campaign; deck: number; party: boolean; titleOf: (ref: string) => string | undefined }) {
  const { user, name } = useAuth(); const look = useAvatar(); const first = useSyncWith(s => (!!user && !!s.stage && s.status === "syncing" && !s.lastSync ? s.stage : undefined)); const offline = useSyncWith(s => s.status === "offline"); 
  const { mood, line } = hub({ t, h: health(t), k, deck, party, offline, stage: first, titleOf });
  return <V c="gap-4"><Row c="gap-4"><Buddy look={look} mood={mood} act={first && !party ? "run" : undefined} size={104} name="your character" /><V c="flex-1"><H1 c="text-3xl md:text-5xl">{name ? `Hello, ${name}` : "Ready when you are"}</H1><T accessibilityLiveRegion="polite" c="mt-2">{line}</T><V c="mt-2"><StreakBadge /></V></V></Row>
    <V c="flex-row flex-wrap items-center gap-3"><ChangePath /><Spot id="share"><ShareProgress cert={cert} c="btn-small" /></Spot></V></V>;
});
/** What to do next on the active path. */
const NextUp = memo(function NextUp({ cert, t, k, deck, party, titleOf }: { cert: Cert; t: Track; k: Campaign; deck: number; party: boolean; titleOf: (ref: string) => string | undefined }) {
  const h = health(t); const done = t.cleared >= k.total; const level = k.levels[Math.min(k.total, t.cleared + 1) - 1]; const gate = Math.min(k.total, nextCheckpoint(t)); const packed = useDownloadsWith(d => (done ? "none" : levelPackState(d, cert, level.n))); const saved = useDownloadsWith(d => !!(d.held.get(`${cert}:0`)?.kept || d.held.get(`${cert}:${level.n}`)?.kept)); const { next } = hub({ t, h, k, deck, party, offline: false, stage: undefined, titleOf });
  return <Spot id="next"><Reveal c="card overflow-hidden border-primary"><Row c="gap-4 border-b border-line bg-raised px-5 py-3"><Arc value={t.cleared / k.total} size={56}><T c="text-sm font-bold">{Math.round((t.cleared / k.total) * 100)}%</T></Arc><V c="flex-1"><T c="font-display text-xl font-bold">{nameOf(cert)}</T><T c="text-sm text-muted">{t.cleared} of {k.total} levels cleared</T></V><Link c="text-sm" onPress={() => go("/map", "navigate")}>Map</Link></Row>
    <V c="gap-4 p-5"><V c="flex-row items-start gap-4"><V c="flex-1 gap-3"><V c="flex-row flex-wrap gap-2"><Badge tone={next.tone} icon={next.icon}>{next.tag}</Badge><PackBadge state={packed} saved={saved} /></V><T accessibilityRole="header" c="font-display text-3xl font-bold leading-tight md:text-4xl">{next.title}</T><T>{next.text}</T></V><Buddy quiet look={HOSTS[cert].look} mood="curious" size={88} name={HOSTS[cert].name} /></V>
      <V c="gap-3"><Btn c="btn-primary action" onPress={() => { play("page"); go(next.to, "push"); }}>{next.cta}</Btn>{h.state !== "exam" && !done && !level.checkpoint && <Btn c="action" to={`/lesson/${gate}`}><Icon name="skip" c="size-5" />Skip ahead at level {gate}</Btn>}</V></V></Reveal></Spot>;
});
const LOOKUPS = [["Ports", "/almanac?kind=protocol"], ["Attacks", "/almanac?kind=attack"], ["Situations", "/recall?list=situations"], ["Exam pointers", "/almanac?kind=pointers"]] as const;
/** Typing here draws this card and nothing else. */
const LookUp = memo(function LookUp() {
  const [find, setFind] = useState(""); const search = () => { play("page"); go(`/almanac?q=${encodeURIComponent(find.trim())}`, "navigate"); };
  return <V c="card gap-4 p-5"><H2>Look something up</H2><Row c="gap-2"><V c="flex-1"><Field accessibilityLabel="Search the Almanac" placeholder="Port 443, phishing" value={find} onChangeText={setFind} returnKeyType="search" onSubmitEditing={search} /></V><Btn accessibilityLabel="Search" c="px-3" onPress={search}><Icon name="search" /></Btn></Row>
    <Grid cols={2} gap={8}>{LOOKUPS.map(([l, to]) => <Btn key={l} c="btn-small w-full" onPress={() => { play("page"); go(to, "navigate"); }}>{l}</Btn>)}</Grid></V>;
});
const WeeklyQuest = memo(function WeeklyQuest({ cert }: { cert: Cert }) {
  const { quests, squad, status } = useSquad(); const quest = quests?.find(q => q.track_id === cert); const cheers = squad?.cheers.filter(c => !c.seen).length ?? 0; const lost = !quest && (status === "error" || status === "offline");
  return <Press accessibilityRole="link" onPress={() => { play("page"); go("/squad", "navigate"); }} c="card gap-2 p-5"><Row c="gap-3"><Icon name="squad" c="text-primary" /><T c="flex-1 font-display text-xl font-bold">Weekly quest</T>{cheers > 0 && <Badge tone="s-learn">{`${cheers} new ${cheers === 1 ? "cheer" : "cheers"}`}</Badge>}<Icon name="next" c="size-5 text-muted" /></Row>
    <T c="min-h-10 text-sm text-muted">{quest ? questTitle(quest) : lost ? "The quest did not load. Your practice still counts toward it." : "Reach a shared goal with other learners and see where you stand."}</T><Bar value={quest ? quest.progress / quest.goal : 0} tone={quest?.completed ? "phosphor" : "signal"} /><T c="text-sm tabular-nums text-muted">{quest ? `${quest.progress} of ${quest.goal}${quest.completed ? ". Finished." : ""}` : "Open your squad"}</T></Press>;
});
const More = memo(function More({ cert }: { cert: Cert }) {
  const stale = useDownloadsWith(d => hasUpdate(d, cert)); return <V c="card">{([["/downloads", "save", "Offline downloads", stale ? "Update Available" : ""], ["/discuss", "notes", "Notes and discussion", ""]] as const).map(([to, icon, l, tag], i) => <Press key={to} accessibilityRole="link" onPress={() => { play("page"); go(to); }} c={`min-h-16 flex-row items-center gap-3 px-5 py-3 ${i ? "border-t border-line" : ""}`}><Icon name={icon} c="text-primary" /><T c="flex-1 font-bold">{l}</T>{!!tag && <Badge tone="s-due" icon="sync">{tag}</Badge>}<Icon name="next" c="size-5 text-muted" /></Press>)}</V>;
});

/** Answers one question: what should I do next? Everything else stays one tap away, and is drawn once the answer is on screen. */
function Hub({ cert }: { cert: Cert }) {
  const st = useStudy(cert); const { user, member } = useAuth(); const [party, setParty] = useState(false); useFocusEffect(useCallback(() => { if (!takeParty()) return; setParty(true); const t = setTimeout(() => play("milestone"), 250); return () => clearTimeout(t); }, [])); const { list, y } = useScroller(); const { wide } = useEnv(); const later = useLater();
  const { ready, lib, terms, tracks, progress } = st; const k = st.campaigns[cert]; const mine = tracks[cert]; const t = useMemo(() => mine ?? newTrack(), [mine]); const state = health(t).state; const due = useMemo(() => dueIds(t).length, [t]);
  const deck = useMemo(() => (ready ? refresher(st, cert, t, "count").length : 0), [ready, lib, progress, cert, t]); const incident = useMemo(() => (ready ? nextIncident(st, cert) : null), [ready, lib, progress, cert]); // eslint-disable-line react-hooks/exhaustive-deps
  const shaky = useMemo(() => termsMet(t).filter(id => termStrength(t, id) === "shaky").flatMap(id => terms.get(id) ?? []).slice(0, 6), [t, terms]); const paused = TRACKS.filter(x => x.code !== cert && tracks[x.code]); const titleOf = useCallback((ref: string) => lessonAt(lib, ref)?.title, [lib]);
  useEffect(() => { if (!ready || pinged) return; if (state !== "fresh") { pinged = true; play("decay"); } else if (deck > 1) { pinged = true; play("ready"); } }, [ready, deck, state]);
  return <Profiler id="Home" onRender={slow}><Page scroller={list} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }} wide>
    <Greeting cert={cert} t={t} k={k} deck={deck} party={party} titleOf={titleOf} />
    {!ready ? <CardSkeleton /> : <><Resume cert={cert} /><NextUp cert={cert} t={t} k={k} deck={deck} party={party} titleOf={titleOf} />
      <Grid cols={1} wide={2}>{incident && <Tile to="/play?mode=incident" icon="log" title="3-minute incident" text={incident.title} />}
        {deck ? <Tile to="/play?mode=refresher" icon="cards" tone="text-due" title="2-minute refresher" text={due ? `${due} ${due === 1 ? "term is" : "terms are"} due` : `${deck} ${deck === 1 ? "question" : "questions"} to go over`} /> : <Tile to="/recall" icon="cards" title="Definition cards" text="Flip through terms and situations" />}</Grid>
      {later && !!shaky.length && <V c="gap-3"><H2>Shaky right now</H2><V c="flex-row flex-wrap gap-2">{shaky.map(e => <Press key={e.id} accessibilityRole="link" onPress={() => go(`/almanac?term=${e.id}`)} c="badge s-miss min-h-11"><Icon name="missed" c="size-4" /><T style={{ flexShrink: 1 }}>{e.term}</T></Press>)}</V></V>}{later && user && <TelemetryChoice once />}</>}
    {later && <Grid cols={1} wide={2} gap={24}>{[ready && <Spot key="r" id="retention"><Decay t={t} action={false} /></Spot>, <StreakCard key="s" />, <LookUp key="l" />,
      !!paused.length && <V key="p" c="card gap-2 p-5"><H2>Paused</H2>{paused.map(x => <Row key={x.code} c="justify-between gap-2"><T c="flex-1">{x.name}, {tracks[x.code]!.cleared} levels</T>{health(tracks[x.code]!).state !== "fresh" && <Badge tone="s-due" icon="clock">At risk</Badge>}</Row>)}<Link c="text-sm" to="/paths">Open the shelf</Link></V>,
      <WeeklyQuest key="q" cert={cert} />, <More key="d" cert={cert} />,
      !member && <T key="g" c="text-sm text-muted">You are practicing as a guest, so progress stays on this device. <Word onPress={() => go("/signup")}>Sign up</Word> or <Word onPress={() => go("/login")}>log in</Word> to keep it everywhere.</T>]}</Grid>}</Page>
    {party && <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: wide ? "34%" : "30%" }}><Burst /><Burst late={260} /></View>}</Profiler>;
}
