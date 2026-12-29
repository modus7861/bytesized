import { useState } from "react";
import { setTelemetry, telemetryChoice } from "@bytesized/shared/app/bytesizedDb";
import { Btn, H2, T, V } from "~/ui/kit";

/** Consent for the study data. Nothing is uploaded until the learner says yes. */
export default function TelemetryChoice({ once = false }: { once?: boolean }) {
  const [v, setV] = useState(telemetryChoice); const pick = (x: "on" | "off") => { setTelemetry(x); setV(x); }; if (once && v) return null;
  return <V c="card gap-3 p-5"><H2>Share your results?</H2><T>Optional. We would get each result, how sure you were, the time taken and any rating you give, linked to your account, to study whether ByteSized works. Never your notes.</T>
    <V c="flex-row flex-wrap gap-2"><Btn accessibilityState={{ selected: v === "on" }} c={v === "on" ? "on" : ""} onPress={() => pick("on")}>Share results</Btn><Btn accessibilityState={{ selected: v === "off" }} c={v === "off" ? "on" : ""} onPress={() => pick("off")}>Do not share</Btn></V></V>;
}
