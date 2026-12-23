import type { Cert } from "../../shared/types";
import { TRACKS } from "../data/tracks";

export default function CertTabs({ value, onPick }: { value: Cert; onPick: (c: Cert) => void }) {
  return <div role="group" aria-label="Certification" className="grid grid-cols-4 gap-2">{TRACKS.map(t =>
    <button key={t.code} aria-pressed={t.code === value} aria-label={t.name} onClick={() => onPick(t.code)} className={`btn px-1 font-display text-lg ${t.code === value ? "on" : ""}`}>{t.code}</button>)}</div>;
}
