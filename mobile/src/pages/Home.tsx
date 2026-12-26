import { Redirect, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { useAuth } from "@bytesized/shared/app/auth";
import { takeParty } from "@bytesized/shared/app/onboarding";
import { useAvatar } from "@bytesized/shared/app/prefs";
import { refresher } from "@bytesized/shared/app/session";
import { useSquad } from "@bytesized/shared/app/social";
import { nextIncident, useStudy } from "@bytesized/shared/app/study";
import { useShownPath } from "@bytesized/shared/app/tour";
import { dueIds, health, newTrack, nextCheckpoint, termsMet, termStrength } from "@bytesized/shared/campaign";
import { lessonAt } from "@bytesized/shared/compose";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { hub } from "@bytesized/shared/copy/words";
import { isCert } from "@bytesized/shared/prefs";
import { questTitle } from "@bytesized/shared/social";
import type { Cert } from "@bytesized/shared/types";
import Buddy from "~/parts/Buddy";
import { HOSTS } from "~/parts/Character";
import { Word } from "~/parts/Controls";
import Decay from "~/parts/Decay";
import { PackBadge } from "~/parts/Downloads";
import Resume from "~/parts/Resume";
import Screen, { Spot, useScroller, useSync } from "~/parts/Screen";
import ShareProgress from "~/parts/ShareProgress";
import { CardSkeleton, ListSkeleton } from "~/parts/Skeleton";
import { Arc, Badge, Burst } from "~/parts/Status";
import TelemetryChoice from "~/parts/TelemetryChoice";
import { hasUpdate, levelPackState, useDownloads } from "~/platform/material";
import { Bar, Btn, Field, go, Grid, H1, H2, Icon, type IconName, Link, Page, Press, Reveal, Row, T, useEnv, V } from "~/ui/kit";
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

/** Answers one question: what should I do next? Everything else stays one tap away. */
function Hub({ cert }: { cert: Cert }) {
  const st = useStudy(cert); const { user, member, name } = useAuth(); const [party, setParty] = useState(false); useFocusEffect(useCallback(() => { if (!takeParty()) return; setParty(true); const t = setTimeout(() => play("milestone"), 250); return () => clearTimeout(t); }, [])); const { list, y } = useScroller(); const { wide } = useEnv(); const d = useDownloads();
  const look = useAvatar(); const sync = useSync(); const { quests, squad } = useSquad(); const quest = quests?.find(q => q.track_id === cert); const cheers = squad?.cheers.filter(c => !c.seen).length ?? 0; const [find, setFind] = useState(""); const k = st.campaigns[cert]; const t = st.tracks[cert] ?? newTrack(); const h = health(t); const level = k.levels[Math.min(k.total, t.cleared + 1) - 1]; const done = t.cleared >= k.total;
  const deck = st.ready ? refresher(st, cert, t, "count").length : 0; const incident = st.ready ? nextIncident(st, cert) : null; const due = dueIds(t).length; const gate = Math.min(k.total, nextCheckpoint(t)); const shaky = termsMet(t).filter(id => termStrength(t, id) === "shaky").flatMap(id => st.terms.get(id) ?? []).slice(0, 6); const paused = TRACKS.filter(x => x.code !== cert && st.tracks[x.code]);
  useEffect(() => { if (!st.ready || pinged) return; if (h.state !== "fresh") { pinged = true; play("decay"); } else if (deck > 1) { pinged = true; play("ready"); } }, [st.ready, deck, h.state]);
  const first = !!user && !!sync.stage && sync.status === "syncing" && !sync.lastSync; const { mood, line, next } = hub({ t, h, k, deck, party, offline: sync.status === "offline", stage: first ? sync.stage : undefined, titleOf: ref => lessonAt(st.lib, ref)?.title });
  const search = () => { play("page"); go(`/almanac?q=${encodeURIComponent(find.trim())}`, "navigate"); }; const packed = done ? "none" : levelPackState(d, cert, level.n);
  return <><Page scroller={list} onScroll={e => { y.current = e.nativeEvent.contentOffset.y; }} wide>
    <V c="gap-4"><Row c="gap-4"><Buddy look={look} mood={mood} act={first && !party ? "run" : undefined} size={104} name="your character" /><V c="flex-1"><H1 c="text-3xl md:text-5xl">{name ? `Hello, ${name}` : "Ready when you are"}</H1><T accessibilityLiveRegion="polite" c="mt-2">{line}</T></V></Row>
      <V c="flex-row flex-wrap items-center gap-3">{st.days > 0 && <Badge tone="s-due" icon="bolt">{`${st.days} ${st.days === 1 ? "day" : "days"} practiced`}</Badge>}<Spot id="share"><ShareProgress cert={cert} c="btn-small" /></Spot></V></V>
    {!st.ready ? <CardSkeleton /> : <><Resume cert={cert} />
      <Spot id="next"><Reveal c="card overflow-hidden border-primary"><Row c="gap-4 border-b border-line bg-raised px-5 py-3"><Arc value={t.cleared / k.total} size={56}><T c="text-sm font-bold">{Math.round((t.cleared / k.total) * 100)}%</T></Arc><V c="flex-1"><T c="font-display text-xl font-bold">{nameOf(cert)}</T><T c="text-sm text-muted">{t.cleared} of {k.total} levels cleared</T></V><Link c="text-sm" onPress={() => go("/map", "navigate")}>Map</Link></Row>
        <V c="gap-4 p-5"><V c="flex-row items-start gap-4"><V c="flex-1 gap-3"><V c="flex-row flex-wrap gap-2"><Badge tone={next.tone} icon={next.icon}>{next.tag}</Badge><PackBadge state={packed} /></V><T accessibilityRole="header" c="font-display text-3xl font-bold leading-tight md:text-4xl">{next.title}</T><T>{next.text}</T></V><Buddy look={HOSTS[cert].look} mood="curious" size={88} name={HOSTS[cert].name} /></V>
          <V c="gap-3"><Btn c="btn-primary action" onPress={() => { play("page"); go(next.to, "push"); }}>{next.cta}</Btn>{h.state !== "exam" && !done && !level.checkpoint && <Btn c="action" to={`/lesson/${gate}`}><Icon name="skip" c="size-5" />Skip ahead at level {gate}</Btn>}</V></V></Reveal></Spot>
      <Grid cols={1} wide={2}>{incident && <Tile to="/play?mode=incident" icon="log" title="3-minute incident" text={incident.title} />}
        {deck ? <Tile to="/play?mode=refresher" icon="cards" tone="text-due" title="2-minute refresher" text={due ? `${due} ${due === 1 ? "term is" : "terms are"} due` : `${deck} ${deck === 1 ? "question" : "questions"} to go over`} /> : <Tile to="/recall" icon="cards" title="Definition cards" text="Flip through terms and situations" />}</Grid>
      {!!shaky.length && <V c="gap-3"><H2>Shaky right now</H2><V c="flex-row flex-wrap gap-2">{shaky.map(e => <Press key={e.id} accessibilityRole="link" onPress={() => go(`/almanac?term=${e.id}`)} c="badge s-miss min-h-11"><Icon name="missed" c="size-4" /><T style={{ flexShrink: 1 }}>{e.term}</T></Press>)}</V></V>}{user && <TelemetryChoice once />}</>}
    <Grid cols={1} wide={2} gap={24}>{[st.ready && <Spot key="r" id="retention"><Decay t={t} action={false} /></Spot>,
      <V key="l" c="card gap-4 p-5"><H2>Look something up</H2><Row c="gap-2"><V c="flex-1"><Field accessibilityLabel="Search the Almanac" placeholder="Port 443, phishing" value={find} onChangeText={setFind} returnKeyType="search" onSubmitEditing={search} /></V><Btn accessibilityLabel="Search" c="px-3" onPress={search}><Icon name="search" /></Btn></Row>
        <Grid cols={2} gap={8}>{([["Ports", "/almanac?kind=protocol"], ["Attacks", "/almanac?kind=attack"], ["Situations", "/recall?list=situations"], ["Exam pointers", "/almanac?kind=pointers"]] as const).map(([l, to]) => <Btn key={l} c="btn-small w-full" onPress={() => { play("page"); go(to, "navigate"); }}>{l}</Btn>)}</Grid></V>,
      !!paused.length && <V key="p" c="card gap-2 p-5"><H2>Paused</H2>{paused.map(x => <Row key={x.code} c="justify-between gap-2"><T c="flex-1">{x.name}, {st.tracks[x.code]!.cleared} levels</T>{health(st.tracks[x.code]!).state !== "fresh" && <Badge tone="s-due" icon="clock">At risk</Badge>}</Row>)}<Link c="text-sm" to="/paths">Open the shelf</Link></V>,
      <Press key="q" accessibilityRole="link" onPress={() => { play("page"); go("/squad", "navigate"); }} c="card gap-2 p-5"><Row c="gap-3"><Icon name="squad" c="text-primary" /><T c="flex-1 font-display text-xl font-bold">Weekly quest</T>{cheers > 0 && <Badge tone="s-learn">{`${cheers} new ${cheers === 1 ? "cheer" : "cheers"}`}</Badge>}<Icon name="next" c="size-5 text-muted" /></Row>
        <T c="min-h-10 text-sm text-muted">{quest ? questTitle(quest) : "Reach a shared goal with other learners and see where you stand."}</T><Bar value={quest ? quest.progress / quest.goal : 0} tone={quest?.completed ? "phosphor" : "signal"} /><T c="text-sm tabular-nums text-muted">{quest ? `${quest.progress} of ${quest.goal}${quest.completed ? ". Finished." : ""}` : "Open your squad"}</T></Press>,
      <V key="d" c="card">{([["/downloads", "save", "Offline downloads", hasUpdate(d, cert) ? "Update Available" : ""], ["/discuss", "notes", "Notes and discussion", ""]] as const).map(([to, icon, l, tag], i) => <Press key={to} accessibilityRole="link" onPress={() => { play("page"); go(to); }} c={`min-h-16 flex-row items-center gap-3 px-5 py-3 ${i ? "border-t border-line" : ""}`}><Icon name={icon} c="text-primary" /><T c="flex-1 font-bold">{l}</T>{!!tag && <Badge tone="s-due" icon="sync">{tag}</Badge>}<Icon name="next" c="size-5 text-muted" /></Press>)}</V>,
      !member && <T key="g" c="text-sm text-muted">You are practicing as a guest, so progress stays on this device. <Word onPress={() => go("/signup")}>Sign up</Word> or <Word onPress={() => go("/login")}>log in</Word> to keep it everywhere.</T>]}</Grid></Page>
    {party && <View pointerEvents="none" style={{ position: "absolute", left: "50%", top: wide ? "34%" : "30%" }}><Burst /><Burst late={260} /></View>}</>;
}
