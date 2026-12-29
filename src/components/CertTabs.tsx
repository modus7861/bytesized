import type { Cert } from "@bytesized/shared/types";
import { TRACKS } from "@bytesized/shared/copy/tracks";

export default function CertTabs({ value, onPick }: { value: Cert; onPick: (c: Cert) => void }) {
  return <div role="group" aria-label="Certification" className="grid grid-cols-2 gap-2 sm:grid-cols-4">{TRACKS.map(t =>
    <button key={t.code} aria-pressed={t.code === value} onClick={() => onPick(t.code)} className={`btn px-1 font-display text-lg ${t.code === value ? "on" : ""}`}>{t.name}</button>)}</div>;
}
