const PATHS = {
  home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z", tracks: "M8 6h12M8 12h12M8 18h8M4 6h.01M4 12h.01M4 18h.01", notes: "M6 3h9l4 4v14H6zM9 11h7M9 15h7",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6", studio: "M4 20h16M6 16 16 6l3 3L9 19H6z",
  new: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", learning: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v8M8 12h8", due: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v4l3 2",
  missed: "M5 12a7 7 0 1 0 2-5M7 3v4h4", mastered: "m5 13 4 4L19 7", close: "M6 6l12 12M18 6 6 18", next: "m9 5 7 7-7 7", flag: "M6 21V4h11l-2 4 2 4H6",
  offline: "M4 4l16 16M7 18h9M7 18a4 4 0 0 1-1-7.9M10 6.3A5.500 5.500 0 0 1 17 11a3.500 3.500 0 0 1 3 5", sync: "M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5", book: "M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-4a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h4z",
  sound: "M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11", mute: "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4",
};
export type IconName = keyof typeof PATHS;
export default function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"><path d={PATHS[name]} /></svg>;
}
