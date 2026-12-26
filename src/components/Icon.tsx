import { PATHS, type IconName } from "@bytesized/shared/art/icons";
export type { IconName };
export default function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${/(^| )size-/.test(className) ? "" : "size-6"} ${className}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"><path d={PATHS[name]} /></svg>;
}
