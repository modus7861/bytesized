import { Link } from "react-router-dom";
import { DECAY, fallback, health, type Track } from "../../shared/campaign";
import Icon from "./Icon";

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
/** How long a path can wait, in plain words, with what is at stake. Used on Home, the map and the paused shelf. */
export function decayLine(t: Track): { tone: "s-ok" | "s-due" | "s-miss"; label: string; text: string } {
  const h = health(t); const back = fallback(t); const kind = t.paused ? "paused" : "active";
  if (t.cleared < 6) return { tone: "s-ok", label: "Safe", text: "Progress is not at risk until you are past your first Checkpoint." };
  if (h.state === "exam") return { tone: "s-miss", label: "Exam due", text: `Pass a 10-question Retention Exam to keep all ${t.cleared} levels. If it does not go your way, you go back to level ${back}, never to zero.` };
  if (h.state === "fading") return { tone: "s-due", label: `${days(h.left)} left`, text: `You have been away ${days(h.days)}. Any practice resets the clock. After ${DECAY[kind].exam} days a Retention Exam checks what stuck.` };
  return { tone: "s-ok", label: `${days(h.left)} left`, text: t.paused ? `Paused paths fade slowly. After ${DECAY.paused.exam} days away, a Retention Exam checks what stuck.` : "Fresh. Any practice resets the clock." };
}
export default function Decay({ t, action = true }: { t: Track; action?: boolean }) {
  const d = decayLine(t); const h = health(t); const limit = DECAY[t.paused ? "paused" : "active"].exam;
  return <section aria-label="Retention" className="card space-y-3 p-5"><div className="flex items-center justify-between gap-3"><h2 className="heading">Retention</h2><span className={`badge ${d.tone}`}><Icon name="clock" className="size-4" />{d.label}</span></div>
    {t.cleared >= 6 && <div aria-hidden className="h-2 overflow-hidden rounded-full bg-line"><span className={`progress rounded-full ${h.state === "fresh" ? "bg-phosphor" : h.state === "fading" ? "bg-amber" : "bg-coral"}`} style={{ transform: `scaleX(${Math.max(0.03, h.left / limit)})` }} /></div>}
    <p className="text-sm text-muted">{d.text}</p>{action && h.state === "exam" && !t.paused && <Link className="btn btn-primary w-full" to="/play?mode=retention">Take the Retention Exam</Link>}</section>;
}
