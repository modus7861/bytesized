import { type ReactNode, useEffect, useState } from "react";
import { nameOf } from "@bytesized/shared/copy/tracks";
import type { Track } from "@bytesized/shared/campaign";
import { checkpointQuestions, levelQuestions, retentionQuestions, SIZE } from "@bytesized/shared/compose";
import type { useStudy } from "@bytesized/shared/app/study";
import type { Mode } from "@bytesized/shared/draft";
import { sizeOf, sizeText, type PackState } from "@bytesized/shared/packs";
import type { Cert } from "@bytesized/shared/types";
import { useOnline } from "~/platform";
import { cancel, carried, download, hasUpdate, hasWhole, keepAtHand, levelPackState, stretch, update, useDownloads, type Downloads } from "~/platform/material";
import { Bar, Btn, go, H1, H2, Icon, Page, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import Character, { HOSTS } from "./Character";
import { ListSkeleton } from "./Skeleton";
import { Badge, Notice } from "./Status";

/** Where a level or an exam stands on this phone, in a word and an icon. */
export const PackBadge = ({ state, saved }: { state: PackState; /** The learner asked for it, so it stays until they remove it. */ saved?: boolean }) => state === "none" ? null : state === "stale" ? <Badge tone="s-due" icon="sync">Update Available</Badge> : <Badge tone="s-ok" icon={saved ? "save" : "mastered"}>{saved ? "Downloaded" : "Ready Offline"}</Badge>;
/** Whether an exam's files can be had right now: from the site, or from inside the app. */
export const useReach = (cert: Cert) => useOnline() || carried(cert);
/** How far a download is. Shown wherever one can be started. */
export function JobBar({ cert }: { cert: Cert }) { const { jobs, errors } = useDownloads(); const j = jobs[cert]; if (j) return <V c="gap-2" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round((j.got / j.total) * 100) }}><Bar value={j.got / j.total} tone="signal" /><Row c="justify-between"><T c="text-sm text-muted">{sizeText(j.got)} of {sizeText(j.total)}</T><Btn c="btn-small" onPress={() => cancel(cert)}>Cancel</Btn></Row></V>; return errors[cert] ? <Notice tone="due" alert>{errors[cert]}</Notice> : null; }
/** What saving something would cost, counting only what is not here yet. */
const costOf = (d: Downloads, cert: Cert, levels: number[]) => sizeOf(d.manifest.tracks.find(t => t.cert === cert)!.activities.filter(a => levels.includes(a.n) && levelPackState(d, cert, a.n) !== "ready"));
const finish = (ok: boolean) => { if (ok) play("ready"); };

/** Beside a lesson or a level: save this one, the stretch it belongs to, or the whole exam. */
export function SaveLevel({ cert, n }: { cert: Cert; n: number }) {
  const d = useDownloads(); const online = useReach(cert); const [more, setMore] = useState(false); const state = levelPackState(d, cert, n); const track = d.manifest.tracks.find(t => t.cert === cert)!; const leg = stretch(d, cert, n).map(a => a.n); const legReady = leg.every(x => levelPackState(d, cert, x) === "ready"); const busy = !!d.jobs[cert]; const get = (levels: number[]) => { play("tap"); void download(cert, levels).then(finish); };
  const own = d.held.get(`${cert}:${n}`)?.kept || d.held.get(`${cert}:0`)?.kept;
  return <V c="card gap-3 p-5"><Row c="flex-wrap gap-2"><H2 c="flex-1">Offline</H2><PackBadge state={state} saved={own} /></Row>
    <T c="text-sm text-muted">{own ? "Saved on this phone: the lesson, the questions and their answers, the terms and the sounds. It works in airplane mode." : state === "ready" ? "A copy is on this phone for now, so it works in airplane mode. Download it to keep it." : "Save this before you lose signal. The lesson, the questions, the feedback and your progress all work without a connection."}</T>
    <JobBar cert={cert} />{!busy && <>{state === "stale" ? <Btn disabled={!online} onPress={() => { play("tap"); void update(cert).then(finish); }}><Icon name="sync" c="size-5" />Update downloads</Btn> : !own && <Btn disabled={!online && state === "none"} onPress={() => get([n])}><Icon name="save" c="size-5" />Download for Offline ({sizeText(costOf(d, cert, [n]) || track.activities[n - 1].bytes)})</Btn>}
      {more ? <V c="gap-2">{!legReady && <Btn disabled={!online} onPress={() => get(leg)}>Levels {leg[0]} to {leg[leg.length - 1]} ({sizeText(costOf(d, cert, leg))})</Btn>}{!hasWhole(d, cert) && <Btn disabled={!online} onPress={() => get([0])}>All of {nameOf(cert)} ({sizeText(track.library.bytes)})</Btn>}<Btn to="/downloads">Manage Offline Storage</Btn></V> : <Btn c="btn-small" onPress={() => setMore(true)}>More to download</Btn>}</>}</V>;
}
/** The whole exam, on the page where it is chosen. */
export function SaveTrack({ cert }: { cert: Cert }) {
  const d = useDownloads(); const online = useReach(cert); const lib = d.manifest.tracks.find(t => t.cert === cert)!.library; const whole = d.held.get(`${cert}:0`); const stale = hasUpdate(d, cert); const some = [...d.held.values()].filter(h => h.cert === cert && h.n && h.kept).length;
  return <V c="card gap-3 p-5"><Row c="flex-wrap gap-2"><H2 c="flex-1">Take it offline</H2>{stale ? <PackBadge state="stale" /> : whole && <PackBadge state="ready" saved={whole.kept} />}</Row>
    <T c="text-sm text-muted">{whole?.kept ? `All of ${nameOf(cert)} is saved on this phone: every lesson, question, term and situation.` : `Every ${nameOf(cert)} lesson, question, term and situation in one download of ${sizeText(lib.bytes)}.${some ? ` ${some} ${some === 1 ? "level is" : "levels are"} saved already.` : ""}`}</T><JobBar cert={cert} />
    {!d.jobs[cert] && (stale ? <Btn disabled={!online} onPress={() => { play("tap"); void update(cert).then(finish); }}><Icon name="sync" c="size-5" />Update downloads</Btn> : whole?.kept ? <Btn to="/downloads">Manage Offline Storage</Btn> : <Btn disabled={!online && !whole} onPress={() => { play("tap"); void download(cert, [0]).then(finish); }}><Icon name="save" c="size-5" />Download for Offline</Btn>)}</V>;
}

type Study = ReturnType<typeof useStudy>;
/** Whether what is on this phone can fill an activity. It deals a trial hand, so the answer is never a guess from file names. */
export function canDeal(st: Study, cert: Cert, mode: Mode, n: number, t: Track): boolean {
  const k = st.campaigns[cert], level = k.levels[n - 1]; try { if (mode === "level") return !!level && levelQuestions(st.lib, level, "trial").length >= SIZE.level; if (mode === "checkpoint") return !!level && checkpointQuestions(st.lib, k, n, "trial").length >= SIZE.checkpoint; if (mode === "retention") return retentionQuestions(st.lib, k, t.cleared, "trial").length >= SIZE.retention; return st.lib.questions.length > 0; } catch { return false; }
}
/** Shown in place of something that is not on this phone. Online it fetches it and steps aside. Offline it says plainly what is missing and what still works. */
export function Missing({ cert, n, what, top }: { cert: Cert; n?: number; what: string; top?: ReactNode }) {
  const online = useOnline(); const [failed, setFailed] = useState(false); const d = useDownloads(); const near = [...d.held.values()].filter(h => h.cert === cert && h.n).map(h => h.n).sort((a, b) => a - b);
  const get = () => { setFailed(false); void keepAtHand(cert).then(() => setTimeout(() => setFailed(true), 1500)); }; useEffect(get, [online]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!failed) return <Page>{top}<ListSkeleton rows={4} label={`Getting ${what} ready`} act="think" /></Page>;
  return <Page>{top}<Character look={HOSTS[cert].look} mood="offline" size={120} /><H1>{online ? "This did not download" : "Not on this phone yet"}</H1><T>{online ? `${d.errors[cert] ?? "The study material could not be opened."} Your progress is safe.` : `${what[0].toUpperCase()}${what.slice(1)} was not downloaded before you went offline. Connect once to get it.`}{!online && near.length ? ` You can study ${near.length === 1 ? `level ${near[0]}` : `levels ${near.slice(0, 6).join(", ")}${near.length > 6 ? " and more" : ""}`} right now.` : ""}</T>
    <V c="gap-3">{online || !near.length ? <Btn c="btn-primary action" onPress={get}>Try again</Btn> : <Btn c="btn-primary action" onPress={() => go(`/lesson/${near.find(x => x !== n) ?? near[0]}`)}>Open a downloaded level</Btn>}<Btn c="action" to="/downloads">See your downloads</Btn></V></Page>;
}
