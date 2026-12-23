const Bar = ({ c }: { c: string }) => <div className={`skeleton ${c}`} />;
const Wrap = ({ label, children }: { label: string; children: React.ReactNode }) => <div role="status" className="motion-late"><span className="sr-only">{label}</span><div aria-hidden>{children}</div></div>;

/** Placeholders shaped like the content they stand in for, so nothing jumps when it arrives. */
export const CardSkeleton = () => <Wrap label="Loading your next step"><div className="card p-5 space-y-4"><Bar c="h-4 w-28" /><Bar c="h-8 w-3/4" /><Bar c="h-4 w-full" /><Bar c="h-12 w-full" /></div></Wrap>;
export const ListSkeleton = ({ rows = 5, label = "Loading" }: { rows?: number; label?: string }) => <Wrap label={label}><div className="card divide-y divide-line">{Array.from({ length: rows }, (_, i) =>
  <div key={i} className="flex items-center gap-3 p-4"><Bar c="size-6 rounded-full" /><div className="flex-1 space-y-2"><Bar c="h-4 w-2/3" /><Bar c="h-3 w-1/3" /></div></div>)}</div></Wrap>;
export const DrillSkeleton = () => <Wrap label="Loading the incident"><div className="mx-auto max-w-2xl space-y-4 p-4 pt-20"><Bar c="h-9 w-2/3" /><Bar c="h-4 w-full" />{[0, 1, 2, 3].map(i => <Bar key={i} c="h-12 w-full" />)}</div></Wrap>;
