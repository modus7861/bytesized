import type { ReactNode } from "react";
import type { Strength } from "../../shared/campaign";
import { sourceLabel } from "../../shared/study";
import type { Cert } from "../../shared/types";
import { nameOf } from "../data/tracks";
import Icon, { type IconName } from "./Icon";

export const STRENGTH: Record<Strength, { label: string; tone: string; icon: IconName }> = { new: { label: "New", tone: "s-info", icon: "new" }, shaky: { label: "Shaky", tone: "s-miss", icon: "missed" }, learning: { label: "Learning", tone: "s-learn", icon: "learning" }, strong: { label: "Strong", tone: "s-ok", icon: "mastered" } };
/** State is always an icon and a word, never color alone. */
export const StrengthBadge = ({ k }: { k: Strength }) => <span className={`badge ${STRENGTH[k].tone}`}><Icon name={STRENGTH[k].icon} className="size-4" />{STRENGTH[k].label}</span>;
export function Notice({ tone, icon, children, alert }: { tone: "ok" | "due" | "miss" | "info"; icon?: IconName; children: ReactNode; alert?: boolean }) {
  const icons: Record<typeof tone, IconName> = { ok: "mastered", due: "clock", miss: "flag", info: "notes" };
  return <div role={alert ? "alert" : "status"} className={`notice s-${tone} motion-reveal`}><Icon name={icon ?? icons[tone]} className="mt-0.5 size-5" /><div className="min-w-0 flex-1">{children}</div></div>;
}
/** Shown on everything no human reviewer has signed off on yet. */
export const DraftBadge = () => <span className="badge s-info"><Icon name="flag" className="size-4" />Unreviewed draft</span>;
/** Which exam an item belongs to and that it rests on that exam's own reviewer. Sections are named, files never are. */
export const TrackBadge = ({ cert, src }: { cert: Cert; src?: string[] }) => <span className="badge s-info"><Icon name="book" className="size-4" />{src?.length ? src.slice(0, 2).map(sourceLabel).join("; ") : `From the ${nameOf(cert)} reviewer only`}</span>;
export const Sources = ({ refs }: { refs?: string[] }) => refs?.length ? <ul aria-label="Sources" className="flex flex-wrap gap-1.5">{refs.map(r => <li key={r} className="tag">{r}</li>)}</ul> : null;
/** Progress around a circle. The text inside or beside it carries the meaning. */
export function Arc({ value, size = 96, tone = "stroke-phosphor", children }: { value: number; size?: number; tone?: string; children?: ReactNode }) {
  const v = Math.max(0, Math.min(1, value)); return <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}><svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth={9}><circle cx="50" cy="50" r="44" className="stroke-line" />{v > 0 && <circle cx="50" cy="50" r="44" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - v * 100} strokeLinecap="round" className={`arc ${tone}`} />}</svg>{children}</span>;
}
const COLORS = ["bg-phosphor", "bg-signal", "bg-amber", "bg-coral", "bg-cobalt"];
export const Burst = () => <span aria-hidden className="burst">{Array.from({ length: 18 }, (_, i) => <i key={i} className={COLORS[i % 5]} style={{ "--a": `${i * 20}deg`, "--r": `${-90 - (i % 3) * 34}px`, animationDelay: `${(i % 4) * 45}ms` } as React.CSSProperties} />)}</span>;
