const Bar = ({ c }: { c: string }) => <div className={`skeleton ${c}`} />;
/** The label is read out at once and appears on screen only when loading is slow enough to wonder about. */
const Wrap = ({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) => <div role="status" className={`motion-late ${className}`}><div aria-hidden>{children}</div><p className="motion-caption pt-3 text-center text-sm text-muted">{label}</p></div>;
const many = (n: number, f: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => f(i));

/** Placeholders shaped like the content they stand in for, so nothing jumps when it arrives. */
export const CardSkeleton = () => <Wrap label="Finding your next step"><div className="card p-5 space-y-4"><Bar c="h-6 w-24 rounded-full" /><Bar c="h-8 w-3/4" /><Bar c="h-4 w-full" /><Bar c="h-12 w-full rounded-2xl md:w-48" /></div></Wrap>;
export const ListSkeleton = ({ rows = 5, label = "Loading" }: { rows?: number; label?: string }) => <Wrap label={label}><div className="card divide-y divide-line">{many(rows, i =>
  <div key={i} className="flex items-center gap-3 p-4"><Bar c="size-8 rounded-full" /><div className="flex-1 space-y-2"><Bar c="h-4 w-2/3" /><Bar c="h-3 w-1/3" /></div></div>)}</div></Wrap>;
export const TracksSkeleton = () => <Wrap label="Opening your saved progress"><div className="card divide-y divide-line">{many(4, i => <div key={i} className="space-y-3 px-5 py-4"><Bar c="h-4 w-1/2" /><Bar c="h-2 w-full" /><Bar c="h-3 w-1/3" /></div>)}</div></Wrap>;
export const DrillSkeleton = ({ refresher }: { refresher?: boolean }) => <Wrap label={refresher ? "Building your refresher" : "Opening the incident"} className="mx-auto max-w-3xl space-y-4 p-4 pt-8 md:px-10">
  <div className="space-y-4"><Bar c="h-2 w-full" /><div className="flex items-center gap-4"><Bar c="h-9 flex-1" /><Bar c="size-[72px] rounded-full" /></div><Bar c="h-4 w-full" />{many(4, i => <Bar key={i} c="h-12 w-full rounded-2xl" />)}<div className="grid grid-cols-3 gap-2 pt-4">{many(3, i => <Bar key={i} c="h-12 rounded-2xl" />)}</div></div></Wrap>;
export const StudioSkeleton = ({ label }: { label: string }) => <Wrap label={label}><div className="space-y-3">{many(4, i => <div key={i} className="card flex items-center gap-3 p-4"><div className="flex-1 space-y-2"><Bar c="h-4 w-1/2" /><Bar c="h-3 w-1/3" /></div><Bar c="h-6 w-28 rounded-full" /></div>)}</div></Wrap>;
export const StatsSkeleton = () => <Wrap label="Adding up your progress"><div className="grid grid-cols-3 gap-3">{many(3, i => <div key={i} className="card space-y-2 p-4"><Bar c="h-8 w-10" /><Bar c="h-3 w-full" /></div>)}</div></Wrap>;
