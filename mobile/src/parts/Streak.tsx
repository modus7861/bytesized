import { useStreak } from "@bytesized/shared/app/streak";
import { H2, Icon, Row, T, V } from "~/ui/kit";
import { Badge } from "./Status";

export function StreakBadge() { const { ready, streak, badge } = useStreak(); return ready && streak.total > 0 ? <Badge tone={streak.now ? "s-due" : "s-info"} icon="flame">{badge}</Badge> : null; }
/** The run of days, the week behind it, and how long today is still open. */
export default function StreakCard() {
  const { ready, streak: s, badge, line, freeze, week } = useStreak(); if (!ready) return null;
  return <V c="card gap-3 p-5"><Row c="gap-3"><Icon name="flame" c={`size-8 ${s.now ? "text-due" : "text-muted"}`} /><V c="flex-1"><H2>{s.now ? badge : "Day streak"}</H2><T c="text-sm text-muted">Longest: {s.longest} {s.longest === 1 ? "day" : "days"}</T></V>{s.freezes > 0 && <Badge tone="s-info" icon="gate">{`${s.freezes} ${s.freezes === 1 ? "freeze" : "freezes"}`}</Badge>}</Row>
    <Row c="justify-between gap-1">{week.map(d => <V key={d.day} accessible accessibilityLabel={`${d.day}, ${d.done ? "practiced" : "not practiced"}`} c="items-center gap-1"><V c={`size-8 items-center justify-center rounded-full border ${d.done ? "border-amber bg-amber text-on-fill" : d.today ? "border-primary" : "border-line"}`}>{d.done && <Icon name="mastered" c="size-4" />}</V><T c="text-xs text-muted">{d.today ? "Today" : d.name}</T></V>)}</Row>
    <T c="text-sm">{line}</T><T c="text-sm text-muted">{freeze}</T></V>;
}
