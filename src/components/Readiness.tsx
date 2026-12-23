import type { Stage } from "../../shared/srs";

const PARTS: [Stage, string, string][] = [["mastered", "mastered", "bg-kalamansi"], ["learning", "learning", "bg-primary"], ["due", "due", "bg-mangga"], ["missed", "coming back", "bg-gumamela"]];
/** Readiness for a track. The sentence carries the meaning; the bar only illustrates it. */
export default function Readiness({ n }: { n: Record<Stage | "total", number> }) {
  const words = PARTS.filter(([k]) => n[k]).map(([k, label]) => `${n[k]} ${label}`);
  return <div className="space-y-1.5"><div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-line">{PARTS.filter(([k]) => n[k]).map(([k, , c]) => <span key={k} className={c} style={{ width: `${n.total ? (100 * n[k]) / n.total : 0}%` }} />)}</div>
    <p className="text-sm text-muted">{words.length ? `${words.join(", ")}, of ${n.total}` : `${n.total} incidents, not started`}</p></div>;
}
