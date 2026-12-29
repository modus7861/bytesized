import { router, useLocalSearchParams } from "expo-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { clearUserData, discardFailed, flush, syncAll } from "@bytesized/shared/app/bytesizedDb";
import { useOnboarded } from "@bytesized/shared/app/onboarding";
import { forgetPrefs, useAvatar, usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import { sb } from "@bytesized/shared/app/supabase";
import { startTour } from "@bytesized/shared/app/tour";
import { termsMet, termStrength } from "@bytesized/shared/campaign";
import { useAccess } from "@bytesized/shared/app/access";
import { OVERSIGHT } from "@bytesized/shared/copy/access";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { ROLE, SETTINGS, settingsTab, type SettingsTab, STAGES, when } from "@bytesized/shared/copy/words";
import { sizeText } from "@bytesized/shared/packs";
import { streakOf } from "@bytesized/shared/streak";
import { label } from "@bytesized/shared/text";
import ChangePath from "~/parts/ChangePath";
import CardForm from "~/parts/CardForm";
import Character from "~/parts/Character";
import Screen, { SyncPill, useSync } from "~/parts/Screen";
import { LookSettings, SoundSettings } from "~/parts/Settings";
import ShareProgress from "~/parts/ShareProgress";
import StreakCard from "~/parts/Streak";
import { AvatarWait } from "~/parts/Skeleton";
import { Badge, Notice } from "~/parts/Status";
import TelemetryChoice from "~/parts/TelemetryChoice";
import { useDownloads } from "~/platform/material";
import { eraseDevice, repairApp } from "~/platform/reset";
import { Btn, Field, go, Grid, H1, H2, Icon, type IconName, Link, Page, Press, Reveal, Row, type Scroller, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

const FAILED = "That did not save. Check your connection and try again.";
const Block = ({ title, children }: { title: string; children: ReactNode }) => <V c="card gap-4 p-5"><H2>{title}</H2>{children}</V>;
const Line = ({ k, v }: { k: string; v: string }) => <V c="flex-row justify-between gap-4 border-b border-line py-2"><T c="font-bold">{k}</T><T c="flex-1 text-right">{v}</T></V>;
const Stat = ({ n, text, icon, tone }: { n: number; text: string; icon: IconName; tone: string }) => <V c="card grow gap-1 p-3"><Row c="gap-2"><V c={`size-8 items-center justify-center rounded-lg ${tone}`}><Icon name={icon} c="size-5" /></V><T c="font-display text-3xl font-bold">{n}</T></Row><T c="text-sm text-muted">{text}</T></V>;

/** Settings and account in one place. Guests get the same settings, with an invitation where the account would be. */
export default function Account() {
  const { user, member, id, session, profile, refreshProfile, leave, ready } = useAuth(); const toured = useOnboarded(id); const sync = useSync(); const st = useStudy(); const look = useAvatar(); const path = usePath(); const { held } = useDownloads(); const [name, setName] = useState(profile?.display_name ?? ""); const [msg, setMsg] = useState<{ k: "ok" | "err"; t: string } | null>(null); const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [busy, setBusy] = useState(""); const [confirm, setConfirm] = useState("");
  useEffect(() => { if (profile) setName(profile.display_name ?? ""); }, [profile]); // the profile can arrive after this page opens
  const levels = Object.values(st.tracks).reduce((n, t) => n + t.cleared, 0); const strong = Object.values(st.tracks).reduce((n, t) => n + termsMet(t).filter(id => termStrength(t, id) === "strong").length, 0); const stored = [...held.values()].reduce((n, h) => n + h.bytes, 0);
  const { admin } = useAccess(); const params = useLocalSearchParams<{ tab?: string }>(); const tab = settingsTab(params.tab); const list = useRef<Scroller>(null); const pick = (k: SettingsTab) => { play("tap"); router.setParams({ tab: k }); list.current?.scrollTo({ y: 0, animated: false }); }; const run = streakOf(st.days);
  const head = <><Row c="gap-4"><Character look={look} size={72} /><V c="flex-1 gap-1"><H1>Account</H1>{toured && <Badge tone="s-ok" icon="mastered">Explorer</Badge>}</V></Row>
    <V accessibilityRole="tablist" accessibilityLabel="Settings"><Grid cols={3} wide={6} gap={8}>{SETTINGS.map(([k, l, icon]) => <Press key={k} accessibilityRole="tab" accessibilityState={{ selected: k === tab }} onPress={() => pick(k)} c={`min-h-14 w-full items-center justify-center rounded-lg border px-1 py-1.5 ${k === tab ? "on" : "border-edge bg-surface"}`}><Icon name={icon} c="size-5" /><T numberOfLines={2} c="text-center text-xs font-bold">{l}</T></Press>)}</Grid></V></>;
  const mine = <><Grid cols={3}>{[<Stat key="l" n={levels} text="Levels cleared" icon="gate" tone="bg-signal text-on-fill" />, <Stat key="s" n={strong} text="Strong terms" icon="mastered" tone="bg-phosphor text-on-fill" />, <Stat key="d" n={run.now} text={run.now === 1 ? "Day streak" : "Days in a row"} icon="flame" tone="bg-amber text-on-fill" />]}</Grid>
    <Block title="Path"><T c="text-sm">{path ? `${nameOf(path)} is active, with ${st.tracks[path]?.cleared ?? 0} of ${st.campaigns[path].total} levels cleared.` : "No path is active."}</T><V c="gap-3"><ChangePath c="action" />{path && <ShareProgress cert={path} c="action" />}</V></Block><StreakCard /></>;
  const storage = <Block title="Offline downloads"><T c="text-sm">{stored ? `${sizeText(stored)} of study material is on this phone.` : "No study material is on this phone yet."} You can add, update or remove it at any time. Your progress is stored apart from it.</T><Btn c="action" to="/downloads"><Icon name="save" c="size-5" />Manage Offline Storage</Btn></Block>;
  const tour = <Block title="Help"><T c="text-sm">Your character walks you through the app again. It takes about two minutes and changes nothing.</T><Btn c="action" onPress={() => { play("ready"); startTour(); go("/home", "navigate"); }}>Replay tour</Btn></Block>;
  const signOut = async (wipe: boolean, to = "/") => { setBusy("out"); await flush(true).catch(() => {}); if (wipe) { await clearUserData().catch(() => {}); forgetPrefs(); } await leave(); setBusy(""); go(to, "replace"); };
  const trouble = <Block title="App trouble?"><T c="text-sm">Repair starts the app again and clears unfinished downloads. It keeps your progress.</T><Btn c="action" onPress={() => void repairApp()}>Repair app</Btn></Block>;
  const exit = <Block title="Sign out"><T c="text-sm">Unsynced changes are uploaded first when you are online. Your progress stays on this device.</T><Grid cols={2}><Btn disabled={busy === "out"} c="w-full px-2" onPress={() => void signOut(false, "/login")}>Switch account</Btn><Btn disabled={busy === "out"} c="w-full px-2" onPress={() => void signOut(false)}>Sign out</Btn></Grid></Block>;
  const own = <Block title="Character"><T c="text-sm">Change who studies with you, its color and what it wears.</T><Btn c="action" to="/character">Edit your character</Btn></Block>; const about = <>{tour}{trouble}</>; const looks = <><LookSettings />{own}</>;
  const page = (panels: Partial<Record<SettingsTab, ReactNode>>, top?: ReactNode) => <Screen at="/account" top="main" bottom={false}><Page scroller={list}>{head}{top}<Reveal key={tab} kind="fade" c="gap-6">{panels[tab]}</Reveal></Page></Screen>;
  const oversight = <Block title="What administrators can see"><T c="text-sm">{OVERSIGHT}</T></Block>;
  // Logged in, but the server is out of reach. Studying goes on, and so does signing out.
  if (!user && member) return page({ account: <>{mine}{exit}</>, offline: storage, sound: <SoundSettings />, look: looks, privacy: <><TelemetryChoice />{oversight}</>, about }, <Notice tone="info" icon="offline">{ready ? "Your account could not be reached. Everything you do is saved here and joins it when you reconnect." : "Checking your account. Everything you do is saved here meanwhile."}</Notice>);
  if (!user) return page({ account: <><Block title="Keep your progress"><T>You are looking around as a guest, so anything you do lives on this device. A free account carries it to every device.</T><Grid cols={2}><Btn c="btn-primary w-full" to="/signup">Sign up</Btn><Btn c="w-full" to="/login?from=/account">Log in</Btn></Grid></Block>{mine}</>, offline: storage, sound: <SoundSettings />, look: looks, privacy: <Block title="Privacy"><T c="text-sm">Nothing you do as a guest leaves this device. Leaderboards, cheers and shared results are choices that open with an account.</T></Block>, about });
  const role = profile?.role ?? "learner"; const say = (k: "ok" | "err", t: string) => { setMsg({ k, t }); list.current?.scrollTo({ y: 0, animated: true }); }; const step = sync.stage && sync.status !== "offline" ? STAGES[sync.stage] : "";
  const saveName = async () => { setBusy("name"); const { error } = await sb.from("profiles").update({ display_name: name.trim().slice(0, 60) || null }).eq("id", user.id); setBusy(""); if (error) return say("err", FAILED); await refreshProfile(); say("ok", "Display name saved."); };
  const syncNow = async () => { setBusy("sync"); await syncAll(true); setBusy(""); };
  const changePw = async () => { if (pw.length < 8) return say("err", "Use at least 8 characters."); if (pw !== pw2) return say("err", "Passwords do not match."); setBusy("pw"); const { error } = await sb.auth.updateUser({ password: pw }); setBusy(""); if (error) return say("err", FAILED); setPw(""); setPw2(""); say("ok", "Password updated."); };
  const deleteAccount = async () => { setBusy("del"); const { error } = await sb.rpc("delete_my_account"); setBusy(""); if (error) return say("err", FAILED); await clearUserData().catch(() => {}); forgetPrefs(); await leave(); go("/", "replace"); };
  const note = msg && <Notice key={msg.t} tone={msg.k === "err" ? "miss" : "ok"} alert={msg.k === "err"}>{msg.t}</Notice>; const secret = { secureTextEntry: true, autoCapitalize: "none", autoCorrect: false, autoComplete: "new-password", textContentType: "newPassword" } as const;
  const remove = (title: string, text: string, i: number, control: ReactNode) => <V c={`gap-3 p-5 ${i ? "border-t border-line" : ""}`}><V><T c="font-bold">{title}</T><T c="text-sm">{text}</T></V>{control}</V>;
  const changePassword = <Block title="Change password"><V c="gap-1"><T c="text-sm font-bold">New password</T><Field accessibilityLabel="New password" {...secret} value={pw} onChangeText={setPw} /></V><V c="gap-1"><T c="text-sm font-bold">Confirm new password</T><Field accessibilityLabel="Confirm new password" {...secret} value={pw2} onChangeText={setPw2} /></V><Btn disabled={busy === "pw"} c="action" onPress={() => void changePw()}>{busy === "pw" ? "Updating" : "Update password"}</Btn></Block>;
  /** Anything that removes data comes last, away from the everyday buttons, and asks again before it acts. */
  const removal = <V c="mt-6 gap-4 border-t border-line pt-8"><H2>Remove data</H2><V c="card">
      {remove("Shared device", "Uploads your changes, signs you out and removes your data from this device.", 0, <Btn disabled={busy === "out"} c="action" onPress={() => void signOut(true)}>Sign out and clear</Btn>)}
      {remove("Erase this device", "Removes saved progress, notes, downloads and anything not yet uploaded.", 1, confirm === "cache" ? <Confirm text={`${sync.pending ? `${sync.pending} changes have not synced and will be lost. ` : ""}Erase everything on this device?`} yes="Yes, erase and restart" onYes={() => void eraseDevice()} onNo={() => setConfirm("")} /> : <Btn c="btn-danger action" onPress={() => setConfirm("cache")}>Erase this device</Btn>)}
      {remove("Delete account", "Permanently deletes your account, progress, notes, posts, handle, cheers and shared results from the server and this device.", 2, confirm === "delete" ? <Confirm text={`This cannot be undone. Delete ${user.email}?`} yes="Yes, delete my account" busy={busy === "del"} onYes={() => void deleteAccount()} onNo={() => setConfirm("")} /> : <Btn c="btn-danger action" onPress={() => setConfirm("delete")}>Delete my account</Btn>)}</V></V>;
  return page({ account: <>{mine}<V c="card gap-4 p-5"><Row c="gap-3"><H2 c="flex-1">Profile</H2><T c="text-sm font-bold text-muted">{ROLE[role]}</T></Row><V><Line k="Email" v={user.email ?? "Unknown"} /><Line k="Email confirmed" v={user.email_confirmed_at ? when(user.email_confirmed_at) : "Not yet"} /><Line k="Sign-in method" v={label(user.app_metadata?.provider ?? "email")} /><Line k="Session expires" v={when(session?.expires_at ? session.expires_at * 1000 : null)} /><Line k="Member since" v={when(profile?.created_at ?? user.created_at)} /></V>
      <V c="gap-2"><T c="text-sm font-bold">Display name</T><T c="text-sm text-muted">Only you see this. Other learners see your handle.</T><Field accessibilityLabel="Display name" value={name} maxLength={60} onChangeText={setName} /><Btn disabled={busy === "name"} c="btn-primary action" onPress={() => void saveName()}>{busy === "name" ? "Saving" : "Save"}</Btn></V></V>{changePassword}{exit}{removal}</>, offline: <><Block title="Sync"><Row c="min-h-14 gap-3"><SyncPill s={sync} /><T accessibilityLiveRegion="polite" c="flex-1 text-sm text-muted">{step}</T>{sync.status === "syncing" && <AvatarWait size={56} />}</Row><V><Line k="Waiting to upload" v={String(sync.pending)} /><Line k="Last sync" v={when(sync.lastSync)} />{sync.failed ? <Line k="Could not be saved" v={String(sync.failed)} /> : null}</V>
      {sync.status === "error" && <T c="text-sm text-muted">The last sync did not finish. Everything is saved here and will be sent again.</T>}{!!sync.held && <T c="text-sm text-muted">Some of your work, such as activities you have not finished, is saved on this device. It joins your account after the next server update, with nothing for you to do.</T>}<Btn disabled={busy === "sync"} c="action" onPress={() => void syncNow()}>{busy === "sync" ? "Syncing" : "Sync now"}</Btn>{sync.failed > 0 && <Link c="text-miss" onPress={() => void discardFailed()}>Clear them</Link>}</Block>{storage}</>, sound: <SoundSettings />, look: looks, privacy: <><CardForm tell={r => say(r.ok ? "ok" : "err", r.text)} /><TelemetryChoice />{oversight}</>, about },
    <>{admin && <Btn c="action" to="/console">Open the Admin Console</Btn>}{role !== "learner" && <Btn c="action" to="/admin">Open the Content Studio</Btn>}{note}</>);
}
/** Cancel comes first, so a stray tap never deletes anything. */
function Confirm({ text, yes, busy, onYes, onNo }: { text: string; yes: string; busy?: boolean; onYes: () => void; onNo: () => void }) { return <Reveal c="gap-3"><V accessibilityRole="alert" c="flex-row items-start gap-2 font-bold text-miss"><Icon name="flag" /><T c="flex-1">{text}</T></V><Btn onPress={onNo}>Cancel</Btn><Btn disabled={busy} c="btn-danger" onPress={onYes}>{yes}</Btn></Reveal>; }
