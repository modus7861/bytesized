const PATHS = {
  home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z", tracks: "M5 5h14v4H5zM5 11h14v4H5zM5 17h9v3H5z",
  notes: "M6 3h9l4 4v14H6zM9 11h7M9 15h7", account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6", studio: "M4 20h16M6 16 16 6l3 3L9 19H6z",
};
export type IconName = keyof typeof PATHS;
export default function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round"><path d={PATHS[name]} /></svg>;
}
