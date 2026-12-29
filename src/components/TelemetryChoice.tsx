import { useState } from "react";
import { setTelemetry, telemetryChoice } from "@bytesized/shared/app/bytesizedDb";

/** Consent for the study data. Nothing is uploaded until the learner says yes. */
export default function TelemetryChoice({ once = false }: { once?: boolean }) {
  const [v, setV] = useState(telemetryChoice);
  const pick = (x: "on" | "off") => { setTelemetry(x); setV(x); };
  if (once && v) return null;
  return <section className="card p-5 space-y-3"><h2 className="heading">Share your results?</h2>
    <p>Optional. We would get each result, how sure you were, the time taken and any rating you give, linked to your account, to study whether ByteSized works. Never your notes.</p>
    <div className="flex gap-2 flex-wrap"><button aria-pressed={v === "on"} className={`btn ${v === "on" ? "on" : ""}`} onClick={() => pick("on")}>Share results</button>
      <button aria-pressed={v === "off"} className={`btn ${v === "off" ? "on" : ""}`} onClick={() => pick("off")}>Do not share</button></div></section>;
}
