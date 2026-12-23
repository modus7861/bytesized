import type { ReactNode } from "react";
import type { Stage } from "../../shared/srs";
import Icon, { type IconName } from "./Icon";

export const STAGE: Record<Stage, { label: string; tone: string }> = {
  new: { label: "New", tone: "text-muted" }, missed: { label: "Coming back", tone: "s-miss" }, learning: { label: "Learning", tone: "s-learn" },
  due: { label: "Due", tone: "s-due" }, mastered: { label: "Mastered", tone: "s-ok" },
};
/** State is always an icon and a word, never color alone. */
export function StageBadge({ stage }: { stage: Stage }) {
  const s = STAGE[stage]; return <span className={`badge ${s.tone}`}><Icon name={stage} className="size-4" />{s.label}</span>;
}
export function Notice({ tone, icon, children, alert }: { tone: "ok" | "due" | "miss" | "info"; icon?: IconName; children: ReactNode; alert?: boolean }) {
  const icons: Record<typeof tone, IconName> = { ok: "mastered", due: "due", miss: "flag", info: "notes" };
  return <div role={alert ? "alert" : "status"} className={`notice s-${tone} motion-reveal`}><Icon name={icon ?? icons[tone]} className="mt-0.5 size-5" /><div className="min-w-0 flex-1">{children}</div></div>;
}
export const SampleBadge = () => <span className="badge s-info"><Icon name="flag" className="size-4" />Unreviewed sample</span>;
/** Sources and technical identifiers. The only place outside logs and commands that uses the monospaced face. */
export const Sources = ({ refs }: { refs?: string[] }) => refs?.length ? <ul aria-label="Sources" className="flex flex-wrap gap-1.5">{refs.map(r => <li key={r} className="tag">{r}</li>)}</ul> : null;
