import { DECAY, health, type Track } from "@bytesized/shared/campaign";
import { decayLine } from "@bytesized/shared/copy/words";
import { Bar, Btn, H2, Row, T, V } from "~/ui/kit";
import { Badge } from "./Status";

export default function Decay({ t, action = true }: { t: Track; action?: boolean }) {
  const d = decayLine(t); const h = health(t); const limit = DECAY[t.paused ? "paused" : "active"].exam;
  return <V c="card gap-3 p-5"><Row c="justify-between gap-3"><H2>Retention</H2><Badge tone={d.tone} icon="clock">{d.label}</Badge></Row>{t.cleared >= 6 && <Bar value={Math.max(0.03, h.left / limit)} tone={h.state === "fresh" ? "phosphor" : h.state === "fading" ? "amber" : "coral"} />}
    <T c="text-sm text-muted">{d.text}</T>{action && h.state === "exam" && !t.paused && <Btn c="btn-primary w-full" to="/play?mode=retention">Take the Retention Exam</Btn>}</V>;
}
