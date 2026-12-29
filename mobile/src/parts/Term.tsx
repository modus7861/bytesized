import { Fragment } from "react";
import { usePath } from "@bytesized/shared/app/prefs";
import { useStudy } from "@bytesized/shared/app/study";
import { nameOf } from "@bytesized/shared/copy/tracks";
import { LETTER, sourceLabel, type Entry } from "@bytesized/shared/study";
import { Btn, go, Grid, Icon, T, V } from "~/ui/kit";
import { Word } from "./Controls";

/** The body of one Almanac entry: meaning, a situation, the myth it is usually mixed up with, and where it sits. */
export default function Term({ e, nearby }: { e: Entry; nearby?: Entry[] }) {
  const { campaigns, lib } = useStudy(LETTER[e.at[0][0]]); const path = usePath(); const lessons = e.at.flatMap(a => { const c = LETTER[a[0]]; const l = c === path ? campaigns[c].levels.find(x => x.ref === a && !x.checkpoint) : undefined; return l ? [{ n: l.n, title: lib.lessons.find(x => x.at.includes(a))?.title ?? l.title }] : []; });
  const side = (tone: string, head: string, color: string, text: string) => <V c={`rounded-lg border-l-4 ${tone} bg-raised p-3`}><T c={`text-sm font-bold ${color}`}>{head}</T><T>{text}</T></V>;
  return <V c="gap-3"><T>{e.is}</T>{side("border-cobalt", "What it looks like", "text-muted", e.seen)}<Grid cols={1} wide={2}>{side("border-coral", "Myth", "text-miss", e.myth)}{side("border-phosphor", "Reality", "text-ok", e.truth)}</Grid>
    {!!nearby?.length && <T c="text-sm text-muted">Easy to mix up with {nearby.map((n, i) => <Fragment key={n.id}>{i ? ", " : ""}<Word onPress={() => go(`/almanac?cert=${encodeURIComponent(LETTER[n.at[0][0]])}&term=${n.id}`)}>{n.term}</Word></Fragment>)}.</T>}
    {!!lessons.length && <V accessibilityLabel="Lessons" c="flex-row flex-wrap gap-2">{lessons.map(l => <Btn key={l.n} c="btn-small" to={`/lesson/${l.n}`}><Icon name="cards" c="size-4 text-primary" /><T style={{ flexShrink: 1 }}>{l.title}</T></Btn>)}</V>}
    <V>{([["Part of", e.up], ["On", [...new Set(e.at.map(a => `${nameOf(LETTER[a[0]])} ${a.slice(1)}`))].join(", ")], ["Based on", e.src.map(sourceLabel).join("; ")]] as const).map(([k, v]) => !!v && <T key={k} c="text-sm text-muted"><T c="font-bold">{k}: </T>{v}</T>)}</V></V>;
}
