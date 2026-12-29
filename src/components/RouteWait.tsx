import { useLocation } from "react-router-dom";
import { CardSkeleton, DrillSkeleton, LessonSkeleton, ListSkeleton, MapSkeleton, StudioSkeleton } from "./Skeleton";

/** Holds the place of a page whose code is still loading, in that page's own shape and words. */
export default function RouteWait() {
  const { pathname, search } = useLocation(); const at = pathname.split("/")[1];
  if (at === "play") return <DrillSkeleton mode={new URLSearchParams(search).get("mode") ?? undefined} n={Number(new URLSearchParams(search).get("n"))} />;
  return <main className="page">{at === "home" ? <CardSkeleton /> : at === "map" ? <MapSkeleton /> : at === "lesson" ? <LessonSkeleton /> : at === "admin" ? <StudioSkeleton label="Opening the Content Studio" />
    : <ListSkeleton label={({ almanac: "Opening the Almanac", recall: "Shuffling your cards", squad: "Tuning in to your squad", account: "Opening your account", character: "Waking your character", discuss: "Opening your notes", console: "Opening the console" } as Record<string, string>)[at] ?? "Opening"} />}</main>;
}
