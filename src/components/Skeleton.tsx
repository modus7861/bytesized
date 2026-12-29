import { useEffect, useState } from "react";
import { LEG } from "@bytesized/shared/campaign";
import { useAvatar, useDances } from "@bytesized/shared/app/prefs";
import Character from "./Character";
const Bar = ({ c }: { c: string }) => <div className={`skeleton ${c}`} />;
const LONG = 3500; let turn = 0;
/**
 * The learner's own character, busy with what is loading: running for a move, a page or a sync, thinking while questions or reviewer material are put together.
 * After a few seconds it starts to groove instead, unless that is switched off. It is the same drawing throughout, so nothing blinks or shifts.
 */
export function AvatarWait({ act = "run", size = 72 }: { act?: "run" | "think"; size?: number }) {
  const look = useAvatar(); const dances = useDances(); const [long, setLong] = useState(false); const [mine] = useState(() => turn++);
  useEffect(() => { if (!dances) { setLong(false); return; } const t = setTimeout(() => setLong(true), LONG); return () => clearTimeout(t); }, [dances]);
  return <Character look={look} size={size} act={long ? "dance" : act} turn={mine} mood={long ? "relieved" : act === "think" ? "curious" : "idle"} />;
}
/** The character beside words that say what is being prepared. */
export const Signal = ({ label, act }: { label: string; act?: "run" | "think" }) => <span className="signal"><AvatarWait act={act} size={64} /><span>{label}</span></span>;
/** Three beating dots for a button that is working, with the words beside them. */
export const Dots = ({ label }: { label: string }) => <><span aria-hidden className="dots"><i /><i /><i /></span>{label}</>;
/** The label is read out at once. Nothing shows if the content is ready within 120 ms, and nothing waits for the animation. */
const Wrap = ({ label, act, className = "", children }: { label: string; act?: "run" | "think"; className?: string; children: React.ReactNode }) => <div role="status" className={`motion-late relative ${className}`}><div aria-hidden>{children}</div><p className="signal-seat"><Signal label={label} act={act} /></p></div>;
const many = (n: number, f: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => f(i));

/** Placeholders shaped like the content they stand in for, so nothing jumps when it arrives. */
export const CardSkeleton = () => <Wrap label="Opening your path"><div className="card p-5 space-y-4"><Bar c="h-6 w-24 rounded-full" /><Bar c="h-8 w-3/4" /><Bar c="h-4 w-full" /><Bar c="h-12 w-full rounded-2xl md:w-48" /></div></Wrap>;
export const ListSkeleton = ({ rows = 5, label = "Loading" }: { rows?: number; label?: string }) => <Wrap label={label}><div className="card divide-y divide-line">{many(rows, i =>
  <div key={i} className="flex items-center gap-3 p-4"><Bar c="size-8 rounded-full" /><div className="flex-1 space-y-2"><Bar c="h-4 w-2/3" /><Bar c="h-3 w-1/3" /></div></div>)}</div></Wrap>;
export const TracksSkeleton = () => <Wrap label="Opening your saved progress"><div className="card divide-y divide-line">{many(4, i => <div key={i} className="space-y-3 px-5 py-4"><Bar c="h-4 w-1/2" /><Bar c="h-2 w-full" /><Bar c="h-3 w-1/3" /></div>)}</div></Wrap>;
export const DrillSkeleton = ({ mode = "refresher", n }: { mode?: string; n?: number }) => <Wrap label={mode === "checkpoint" || (mode === "level" && n && n % LEG === 0) ? "Setting up the Checkpoint" : { level: `Setting up level ${n}`, retention: "Setting up your Retention Exam", incident: "Opening the incident log", recall: "Shuffling your cards" }[mode] ?? "Building your refresher"} act="think" className="mx-auto max-w-3xl space-y-4 p-4 pt-8 md:px-10">
  <div className="space-y-4"><Bar c="h-2 w-full" /><div className="flex items-center gap-4"><Bar c="h-9 flex-1" /><Bar c="size-[72px] rounded-full" /></div><Bar c="h-4 w-full" />{many(4, i => <Bar key={i} c="h-12 w-full rounded-2xl" />)}<div className="grid grid-cols-3 gap-2 pt-4">{many(3, i => <Bar key={i} c="h-12 rounded-2xl" />)}</div></div></Wrap>;
export const StudioSkeleton = ({ label }: { label: string }) => <Wrap label={label} act="think"><div className="space-y-3">{many(4, i => <div key={i} className="card flex items-center gap-3 p-4"><div className="flex-1 space-y-2"><Bar c="h-4 w-1/2" /><Bar c="h-3 w-1/3" /></div><Bar c="h-6 w-28 rounded-full" /></div>)}</div></Wrap>;
export const StatsSkeleton = () => <Wrap label="Adding up your progress"><div className="grid grid-cols-3 gap-3">{many(3, i => <div key={i} className="card space-y-2 p-4"><Bar c="h-8 w-10" /><Bar c="h-3 w-full" /></div>)}</div></Wrap>;
export const LandingSkeleton = () => <Wrap label="Opening ByteSized"><div className="frame space-y-10 py-10 md:py-16"><div className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]"><div className="space-y-4"><Bar c="h-12 w-full md:h-16" /><Bar c="h-12 w-2/3 md:h-16" /><Bar c="h-5 w-full" /><Bar c="h-12 w-full rounded-2xl md:w-48" /></div>
  <div className="grid grid-cols-2 place-items-center gap-3">{many(4, i => <Bar key={i} c="size-[148px] rounded-full" />)}</div></div><div className="card space-y-3 p-5"><Bar c="h-6 w-1/3" />{many(4, i => <Bar key={i} c="h-12 w-full rounded-xl" />)}</div></div></Wrap>;
export const PathsSkeleton = () => <Wrap label="Loading the exam outlines"><div className="frame space-y-6 py-8 md:py-12"><Bar c="h-10 w-3/4" /><div className="grid gap-8 lg:grid-cols-[20rem_1fr]"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">{many(4, i => <div key={i} className="card flex items-center gap-3 p-3"><Bar c="size-16 rounded-full" /><div className="flex-1 space-y-2"><Bar c="h-5 w-2/3" /><Bar c="h-3 w-full" /></div></div>)}</div>
  <div className="space-y-3"><div className="flex items-center gap-4"><Bar c="size-28 rounded-full" /><Bar c="h-10 flex-1" /></div>{many(5, i => <div key={i} className="card space-y-3 p-4"><Bar c="h-4 w-2/3" /><Bar c="h-2 w-full" /></div>)}</div></div></div></Wrap>;

export const MapSkeleton = () => <Wrap label="Unrolling the map"><div className="space-y-8"><div className="flex items-center gap-5"><Bar c="size-[104px] shrink-0 rounded-full" /><div className="flex-1 space-y-3"><Bar c="h-10 w-3/4" /><Bar c="h-4 w-full" /></div></div>
  <div className="card overflow-hidden"><div className="flex items-center gap-4 border-b border-line bg-raised p-4"><Bar c="size-14 rounded-xl" /><Bar c="h-6 w-1/2" /></div><div className="mx-auto w-80 space-y-[42px] py-5">{[0, 62, 92, 48, 0].map((x, i) => <div key={i} style={{ transform: `translateX(${129 + x}px)` }} className="w-[62px]"><Bar c="size-[62px] rounded-full" /></div>)}</div></div></div></Wrap>;
export const LessonSkeleton = () => <Wrap label="Opening the lesson"><div className="space-y-8"><div className="space-y-3"><Bar c="h-4 w-20" /><Bar c="h-10 w-3/4" /></div><div className="flex items-end gap-3"><Bar c="size-24 shrink-0 rounded-full" /><Bar c="h-28 flex-1 rounded-xl" /></div>{many(3, i => <Bar key={i} c="h-14 w-full rounded-xl" />)}<Bar c="h-32 w-full rounded-xl" /></div></Wrap>;
