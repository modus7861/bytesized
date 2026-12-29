import { useStreak } from "@bytesized/shared/app/streak";
import Icon from "./Icon";

export function StreakBadge() { const { ready, streak, badge } = useStreak(); return ready && streak.total > 0 ? <p className={`badge text-base ${streak.now ? "s-due" : "s-info"}`}><Icon name="flame" className="size-5" />{badge}</p> : null; }
/** The run of days, the week behind it, and how long today is still open. */
export default function StreakCard() {
  const { ready, streak: s, badge, line, freeze, week } = useStreak(); if (!ready) return null;
  return <section aria-labelledby="streak" className="card space-y-3 p-5"><div className="flex items-center gap-3"><Icon name="flame" className={`size-8 ${s.now ? "text-due" : "text-muted"}`} /><div className="min-w-0 flex-1"><h2 id="streak" className="heading">{s.now ? badge : "Day streak"}</h2><p className="text-sm text-muted">Longest: {s.longest} {s.longest === 1 ? "day" : "days"}</p></div>{s.freezes > 0 && <span className="badge s-info"><Icon name="gate" className="size-4" />{s.freezes} {s.freezes === 1 ? "freeze" : "freezes"}</span>}</div>
    <ul aria-label="The last seven days" className="flex justify-between gap-1">{week.map(d => <li key={d.day} className="grid justify-items-center gap-1 text-xs text-muted"><span className={`grid size-8 place-items-center rounded-full border ${d.done ? "border-amber bg-amber text-on-fill" : d.today ? "border-primary" : "border-line"}`}>{d.done && <Icon name="mastered" className="size-4" />}</span><span aria-hidden>{d.today ? "Today" : d.name}</span><span className="sr-only">{d.day}, {d.done ? "practiced" : "not practiced"}</span></li>)}</ul>
    <p className="text-sm">{line}</p><p className="text-sm text-muted">{freeze}</p></section>;
}
