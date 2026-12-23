import { useState } from "react";
import { setTelemetry, telemetryChoice } from "../lib/bytesizedDb";
import { btn } from "../data/tracks";

/** Consent for the study data. Nothing is uploaded until the learner says yes. */
export default function TelemetryChoice({ once = false }: { once?: boolean }) {
  const [v, setV] = useState(telemetryChoice);
  const pick = (x: "on" | "off") => { setTelemetry(x); setV(x); };
  if (once && v) return null;
  return <section className="card p-4 space-y-2"><h2 className="heading">Help improve ByteSized?</h2>
    <p className="text-sm">Share how each incident went: the result, your confidence, time taken and any rating you give. It is linked to your account and used to study whether the app works. Your notes are never included.</p>
    <div className="flex gap-2 flex-wrap"><button aria-pressed={v === "on"} className={`${btn} ${v === "on" ? "on" : ""}`} onClick={() => pick("on")}>Share results</button>
      <button aria-pressed={v === "off"} className={`${btn} ${v === "off" ? "on" : ""}`} onClick={() => pick("off")}>Do not share</button></div></section>;
}
