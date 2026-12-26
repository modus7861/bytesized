import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { usePath } from "@bytesized/shared/app/prefs";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { sizeOf, sizeText } from "@bytesized/shared/packs";
import type { Cert } from "@bytesized/shared/types";
import Character, { HOSTS } from "~/parts/Character";
import { Details } from "~/parts/Controls";
import { JobBar, PackBadge } from "~/parts/Downloads";
import Screen from "~/parts/Screen";
import { Badge, Notice } from "~/parts/Status";
import { useOnline } from "~/platform";
import { freeSpace } from "~/platform/device";
import { checkForUpdates, clearTemporary, download, hasUpdate, hasWhole, levelPackState, remove, stretch, update, useDownloads, type Downloads as D } from "~/platform/material";
import { Btn, H1, H2, Icon, Page, Reveal, Row, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";

/** Manage Offline Storage: what is saved, how big it is, what is new, and how to remove it. Progress lives elsewhere, and nothing here can touch it. */
export default function Downloads() {
  const d = useDownloads(); const online = useOnline(); const path = usePath(); const [free, setFree] = useState(freeSpace); const [busy, setBusy] = useState(false); const [said, setSaid] = useState(""); useFocusEffect(useCallback(() => { void checkForUpdates(); setFree(freeSpace()); }, []));
  const all = [...d.held.values()]; const size = (f: (h: (typeof all)[number]) => boolean) => all.filter(f).reduce((n, h) => n + h.bytes, 0); const kept = size(h => h.kept), spare = size(h => !h.kept); const list = [...TRACKS].sort((a, b) => Number(b.code === path) - Number(a.code === path)); const behind = TRACKS.filter(t => hasUpdate(d, t.code));
  const run = async (f: () => Promise<unknown>, done: string) => { setBusy(true); setSaid(""); try { await f(); setSaid(done); play("lock"); } catch { setSaid("That did not work. Try again."); } finally { setBusy(false); setFree(freeSpace()); } };
  return <Screen at="/downloads" top="inner" title="Offline Storage"><Page><V c="gap-2"><H1>Manage Offline Storage</H1><T>Everything a download needs is inside it: lessons, questions with their answers and reasons, terms and sounds. It all works in airplane mode.</T></V>
    <V c="card gap-3 p-5"><Row c="gap-6"><V><T c="font-display text-3xl font-bold">{kept ? sizeText(kept) : "0 KB"}</T><T c="text-sm text-muted">downloaded</T></V><V><T c="font-display text-3xl font-bold">{spare ? sizeText(spare) : "0 KB"}</T><T c="text-sm text-muted">temporary copies</T></V></Row>{free !== null && <T c="text-sm text-muted">{free >= 1e9 ? `${(free / 1e9).toFixed(1)} GB` : sizeText(free)} free on this phone.</T>}
      <Row c="gap-2"><Icon name="lock" c="size-5 text-ok" /><T c="flex-1 text-sm">Removing downloads never removes progress. Your levels, answers, notes and anything waiting to sync are kept apart.</T></Row>{spare > 0 && <Btn disabled={busy} onPress={() => void run(clearTemporary, "Temporary copies cleared. Your progress is untouched.")}>Clear Temporary Copies</Btn>}{!!said && <T accessibilityLiveRegion="polite" c="text-sm font-bold">{said}</T>}</V>
    {!online && <Notice tone="info" icon="offline">You are offline. What is Ready Offline works now, and new downloads wait for a connection.</Notice>}{d.outdated && <Notice tone="due">New study material needs a newer version of the app. Update ByteSized to get it. What you have keeps working.</Notice>}
    {!!behind.length && online && !d.outdated && <V c="card gap-3 border-primary p-5"><Row c="gap-3"><H2 c="flex-1">Update Available</H2><Badge tone="s-due" icon="sync">{String(behind.length)}</Badge></Row><T c="text-sm text-muted">Newer material is ready for {behind.map(t => t.name).join(", ")}. The old copy stays in use until the new one is complete.</T><Btn c="btn-primary" disabled={busy || behind.some(t => d.jobs[t.code])} onPress={() => { play("tap"); void Promise.all(behind.map(t => update(t.code))).then(r => { if (r.every(Boolean)) play("ready"); }); }}>Update all</Btn></V>}
    {list.map(t => <Track key={t.code} cert={t.code} d={d} online={online} busy={busy} run={run} />)}</Page></Screen>;
}
/** One exam. Its files are never mixed with another's, so each one can go without touching the rest. */
function Track({ cert, d, online, busy, run }: { cert: Cert; d: D; online: boolean; busy: boolean; run: (f: () => Promise<unknown>, done: string) => Promise<void> }) {
  const [sure, setSure] = useState(false); const track = d.manifest.tracks.find(t => t.cert === cert)!; const mine = [...d.held.values()].filter(h => h.cert === cert).sort((a, b) => a.n - b.n); const bytes = mine.reduce((n, h) => n + h.bytes, 0); const whole = mine.find(h => !h.n); const levels = mine.filter(h => h.n); const working = !!d.jobs[cert]; const ready = (ok: boolean) => { if (ok) play("ready"); };
  const legs = track.activities.filter(a => a.n % 5 === 0 || a.n === track.activities.length).map(a => stretch(d, cert, a.n));
  return <V c="card gap-4 p-5"><Row c="gap-3"><Character still look={HOSTS[cert].look} size={56} /><V c="flex-1"><H2>{nameOf(cert)}</H2><T c="text-sm text-muted">{bytes ? `${sizeText(bytes)} on this phone` : `Nothing saved. The whole exam is ${sizeText(track.library.bytes)}.`}</T></V>{hasUpdate(d, cert) ? <PackBadge state="stale" /> : whole && <PackBadge state="ready" />}</Row><JobBar cert={cert} />
    {!!mine.length && <V>{mine.map((h, i) => <Row key={h.key} c={`gap-3 py-2 ${i ? "border-t border-line" : ""}`}><V c="flex-1"><T c="font-bold">{h.n ? `Level ${h.n}` : "Whole exam"}</T><T c="text-sm text-muted">{sizeText(h.bytes)}. {h.kept ? "Downloaded." : "Temporary copy."}</T></V>{!h.n && !h.kept && <Btn c="btn-small" disabled={busy || working} onPress={() => { play("tap"); void download(cert, [0]).then(ready); }}>Keep</Btn>}<Btn accessibilityLabel={`Delete ${h.n ? `level ${h.n}` : `all of ${nameOf(cert)}`}`} c="btn-small btn-danger" disabled={busy || working} onPress={() => void run(() => remove(cert, [h.n]), `${h.n ? `Level ${h.n}` : nameOf(cert)} removed from this phone. Your progress is untouched.`)}>Delete</Btn></Row>)}</V>}
    {!working && <V c="gap-2">{hasUpdate(d, cert) && <Btn disabled={!online || busy || d.outdated} onPress={() => { play("tap"); void update(cert).then(ready); }}><Icon name="sync" c="size-5" />Update downloads</Btn>}{!hasWhole(d, cert) && <Btn c="btn-primary" disabled={!online || busy} onPress={() => { play("tap"); void download(cert, [0]).then(ready); }}><Icon name="save" c="size-5" />{`Download all (${sizeText(track.library.bytes)})`}</Btn>}
      {levels.length > 1 && (sure ? <Reveal c="gap-2"><T c="text-sm font-bold">Remove every {nameOf(cert)} level from this phone? Your progress stays.</T><Btn onPress={() => setSure(false)}>Keep them</Btn><Btn c="btn-danger" onPress={() => { setSure(false); void run(() => remove(cert, levels.map(h => h.n)), `${nameOf(cert)} levels removed from this phone. Your progress is untouched.`); }}>Yes, remove them</Btn></Reveal> : <Btn disabled={busy} onPress={() => setSure(true)}>Remove all saved levels</Btn>)}</V>}
    {!whole && <Details head={<T c="font-bold">Choose a stretch of levels</T>}><V c="gap-2 px-4 pb-4">{legs.map(l => { const n = l.map(a => a.n); const left = l.filter(a => levelPackState(d, cert, a.n) !== "ready"); return <Row key={n[0]} c="gap-3"><V c="flex-1"><T>Levels {n[0]} to {n[n.length - 1]}</T><T c="text-sm text-muted">{sizeText(sizeOf(left.length ? left : l))}</T></V>{left.length ? <Btn accessibilityLabel={`Download levels ${n[0]} to ${n[n.length - 1]}`} c="btn-small" disabled={!online || busy || working} onPress={() => { play("tap"); void download(cert, n).then(ready); }}>Download</Btn> : <PackBadge state="ready" />}</Row>; })}</V></Details>}</V>;
}
