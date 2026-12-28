import { useState } from "react";
import { usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import { nameOf, TRACKS } from "@bytesized/shared/copy/tracks";
import { decayLine, pathLine } from "@bytesized/shared/copy/words";
import { Btn, go, Icon, Press, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import Character, { HOSTS } from "./Character";
import { Sheet } from "./Controls";
import { Badge } from "./Status";

/** Every path in one list, one tap from Home and Account. Picking one leads to the question that pauses the old path, so nothing switches by accident. */
export default function ChangePath({ c = "btn-small" }: { c?: string }) {
  const [open, setOpen] = useState(false); const close = () => setOpen(false);
  return <><Btn c={c} onPress={() => { play("tap"); setOpen(true); }}><Icon name="tracks" c="size-5" />Change path</Btn><Sheet open={open} onClose={close} title="Change path">{open && <List onClose={close} />}</Sheet></>;
}
function List({ onClose }: { onClose: () => void }) {
  const path = usePath(); const st = useStudy();
  return <V c="gap-3"><T c="text-sm text-muted">One path is active at a time. {path ? `Switching pauses ${nameOf(path)} and keeps its progress.` : "Pick one to start."}</T>
    {TRACKS.map(x => { const t = st.tracks[x.code]; const on = x.code === path; const d = t && !on ? decayLine({ ...t, paused: t.paused ?? t.last }) : null; return <Press key={x.code} accessibilityState={{ selected: on }} onPress={() => { play("page"); onClose(); if (!on) go(`/paths?cert=${encodeURIComponent(x.code)}&switch=1`); }} c={`card min-h-16 flex-row items-center gap-3 p-3 ${on ? "on" : ""}`}><Character still look={HOSTS[x.code].look} size={46} />
      <V c="flex-1"><T c="font-display text-lg font-bold leading-tight">{x.name}</T><T c="text-sm text-muted">{pathLine(t, on)}</T></V>{on ? <Badge tone="s-ok" icon="mastered" c="self-center">Active</Badge> : d ? <Badge tone={d.tone} icon="clock" c="self-center">{d.label}</Badge> : <Icon name="next" c="size-5 text-muted" />}</Press>; })}</V>;
}
