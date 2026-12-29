import { Redirect, type Href } from "expo-router";
import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { useAuth } from "@bytesized/shared/app/auth";
import { entryFor, usePath } from "@bytesized/shared/app/prefs";
import { TRACKS } from "@bytesized/shared/copy/tracks";
import { DEAL, demoSays, LOG_LINES, SHORT } from "@bytesized/shared/copy/words";
import Buddy from "~/parts/Buddy";
import Character, { HOSTS, type Mood } from "~/parts/Character";
import { Word } from "~/parts/Controls";
import Screen from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Badge, Notice } from "~/parts/Status";
import { useCame } from "~/platform/link";
import { Btn, go, Grid, H1, H2, Icon, type IconName, Page, Press, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** A taste of the real thing. The same tap, the same feedback, no account. */
function Demo() {
  const [pick, setPick] = useState<number | null>(null); const right = pick === 3; const mood: Mood = pick === null ? "focused" : right ? "hyped" : "encouraging";
  return <V c="card gap-4 p-5"><Row c="gap-4"><Buddy look={HOSTS["CYSA+"].look} mood={mood} size={96} name={HOSTS["CYSA+"].name} /><V c="flex-1"><H2>Try one now</H2><T accessibilityLiveRegion="polite">{demoSays(pick)}</T></V></Row>
    <V accessibilityLabel="Sample log" c="overflow-hidden rounded-xl border border-line">{LOG_LINES.map((l, i) => <Press still key={l} accessibilityState={{ selected: pick === i }} onPress={() => { setPick(i); play("lock"); play(i === 3 ? "correct" : "miss", 2); }} c={`min-h-12 gap-2 px-3 py-2 font-mono text-sm ${i ? "border-t border-line" : ""} ${pick === i ? "bg-tint" : ""}`}><T>{l}</T>{pick === i && <Badge tone={right ? "s-ok" : "s-due"} icon={right ? "mastered" : "missed"} c="font-sans">{right ? "That's it" : "Look again"}</Badge>}</Press>)}</V></V>;
}
const Mark = ({ icon }: { icon: IconName }) => <V c="size-11 items-center justify-center rounded-xl bg-tint text-primary"><Icon name={icon} /></V>;
const Band = ({ title, children }: { title?: string; children: ReactNode }) => <V c="gap-6 border-t border-line pt-10">{title && <H1>{title}</H1>}{children}</V>;

/** The public intro. It says what the app is, shows it working, and is plain about what is not finished. */
export default function Landing() {
  const { ready, member, user } = useAuth(); const path = usePath(); const came = useCame();
  if (came.fromEmail) return <Redirect href="/login" />; // a confirmation link that came back to the front page
  if (member) { const to = entryFor(member, ready, user); return to ? <Redirect href={to as Href} /> : <Screen at="/" top="public"><Page><ListSkeleton rows={3} label="Opening ByteSized" /></Page></Screen>; } // the intro is for guests only
  return <Screen at="/" top="public" dock={<Grid cols={2}><Btn to="/login">Log in</Btn><Btn c="btn-primary" to="/signup">Sign up</Btn></Grid>}><Page c="gap-10" wide>
    <V c="gap-6"><Reveal><T accessibilityRole="header" c="display">Pass the exam. Keep the skill.</T></Reveal><Reveal i={1}><T c="text-lg">Pick one security certification and climb its map, one short level at a time. Read the log, build the command, make the call. Free, and it works with no signal.</T></Reveal>
      <Reveal i={2}><T>{path ? <>This device already has progress. <Word onPress={() => go("/home")}>Continue on this device</Word></> : <>Just looking? <Word onPress={() => go("/paths")}>See the exam paths</Word></>}</T></Reveal>
      <Reveal i={3} c="pt-6"><Grid cols={2} wide={4} gap={16}>{TRACKS.map(t => <View key={t.code} style={{ alignItems: "center" }}><Buddy look={HOSTS[t.code].look} size={148} name={HOSTS[t.code].name} /></View>)}</Grid></Reveal></V>
    <Demo />
    <Band title="Study that fits a short break"><Grid cols={1} wide={3}>{SHORT.map(([i, time, t, d]) => <V key={t} c="card gap-3 p-5"><Row c="gap-3"><Mark icon={i} /><T c="font-display text-2xl font-bold">{time}</T></Row><T c="font-display text-xl font-bold">{t}</T><T c="text-muted">{d}</T></V>)}</Grid></Band>
    <Band title="How a campaign works"><Grid cols={1} wide={2} gap={28}>{DEAL.map(([i, t, d]) => <V key={t} c="flex-row gap-4"><Mark icon={i} /><V c="flex-1"><T c="font-display text-xl font-bold">{t}</T><T c="text-muted">{d}</T></V></V>)}</Grid></Band>
    <Band title="Four certifications, one at a time"><Grid cols={1} wide={2}>{TRACKS.map(t => <Press key={t.code} accessibilityRole="link" onPress={() => { play("page"); go(`/paths?cert=${encodeURIComponent(t.code)}`); }} c="card flex-row items-center gap-4 p-4"><Character still look={HOSTS[t.code].look} size={80} /><V c="flex-1"><T c="font-display text-2xl font-bold">{t.name}</T><T c="text-muted">{t.blurb}</T></V><Icon name="next" c="size-5 text-muted" /></Press>)}</Grid></Band>
    <Band><H2>Who checks the content</H2><T>Lessons and questions are written from the public exam outlines and from NIST, OWASP and MITRE material. A human reviewer then checks the answer, the sources and the originality. None of it is copied from a real exam.</T><Notice tone="info" icon="flag">That review has not started yet. Until someone signs an item off, it says "Unreviewed draft".</Notice>
      <H2>Your data stays yours</H2><T>Your progress and notes sync privately to your account. Other learners cannot see them, and test administrators can see your progress but never your notes.</T><T>Sharing results for the ByteSized study is a separate choice and starts off. It never includes your notes.</T></Band>
    <V c="border-t border-line pt-6 text-sm text-muted"><T>ByteSized is an independent study tool. It is not affiliated with or endorsed by ISC2 or CompTIA. Exam names belong to their owners.</T></V></Page></Screen>;
}
