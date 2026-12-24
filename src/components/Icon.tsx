const PATHS = {
  home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z", tracks: "M8 6h12M8 12h12M8 18h8M4 6h.01M4 12h.01M4 18h.01", notes: "M6 3h9l4 4v14H6zM9 11h7M9 15h7",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6", studio: "M4 20h16M6 16 16 6l3 3L9 19H6z",
  new: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", learning: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v8M8 12h8", due: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v4l3 2",
  missed: "M5 12a7 7 0 1 0 2-5M7 3v4h4", mastered: "m5 13 4 4L19 7", close: "M6 6l12 12M18 6 6 18", next: "m9 5 7 7-7 7", flag: "M6 21V4h11l-2 4 2 4H6",
  offline: "M4 4l16 16M7 18h9M7 18a4 4 0 0 1-1-7.9M10 6.3A5.500 5.500 0 0 1 17 11a3.500 3.500 0 0 1 3 5", sync: "M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5", book: "M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-4a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h4z",
  call: "M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8", log: "M4 5h16M4 10h10M4 15h16M4 20h7", build: "M4 6l6 6-6 6M13 18h7", match: "M4 6h5M4 18h5M15 6h5M15 18h5M9 6l6 12M9 18l6-12", map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  truth: "M4 12l4 4 6-8M15 15l5 5M20 15l-5 5", sequence: "M4 5h.01M4 12h.01M4 19h.01M9 5h11M9 12h8M9 19h5", fill: "M4 8h16v8H4zM8 11v2", lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z", bolt: "M13 3 5 14h6l-1 7 8-11h-6z", gate: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5", pause: "M8 5v14M16 5v14", up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l4 2", cards: "M8 8h12v12H8zM16 8V4H4v12h4", skip: "M5 5l7 7-7 7zM13 5l7 7-7 7z",
  squad: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20c.6-4 3-6 7-6s6.400 2 7 6M16 4.300a3.500 3.500 0 0 1 0 6.400M18 14.300c2.400.7 3.700 2.700 4 5.700", cheer: "M12 20S4 15.500 4 9.500A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 20 9.500C20 15.500 12 20 12 20z", share: "M12 15V3M7 8l5-5 5 5M5 13v7h14v-7", save: "M12 4v12M7 11l5 5 5-5M5 20h14",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01", sound: "M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.500a8 8 0 0 1 0 11", mute: "M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4",
};
export type IconName = keyof typeof PATHS;
export default function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${/(^| )size-/.test(className) ? "" : "size-6"} ${className}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"><path d={PATHS[name]} /></svg>;
}
