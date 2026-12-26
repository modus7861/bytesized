import { Link } from "react-router-dom";
import { DECAY, health, type Track } from "@bytesized/shared/campaign";
import { decayLine } from "@bytesized/shared/copy/words";
import Icon from "./Icon";

export default function Decay({ t, action = true }: { t: Track; action?: boolean }) {
  const d = decayLine(t); const h = health(t); const limit = DECAY[t.paused ? "paused" : "active"].exam;
  return <section aria-label="Retention" className="card space-y-3 p-5"><div className="flex items-center justify-between gap-3"><h2 className="heading">Retention</h2><span className={`badge ${d.tone}`}><Icon name="clock" className="size-4" />{d.label}</span></div>
    {t.cleared >= 6 && <div aria-hidden className="h-2 overflow-hidden rounded-full bg-line"><span className={`progress rounded-full ${h.state === "fresh" ? "bg-phosphor" : h.state === "fading" ? "bg-amber" : "bg-coral"}`} style={{ transform: `scaleX(${Math.max(0.03, h.left / limit)})` }} /></div>}
    <p className="text-sm text-muted">{d.text}</p>{action && h.state === "exam" && !t.paused && <Link className="btn btn-primary w-full" to="/play?mode=retention">Take the Retention Exam</Link>}</section>;
}
