import { Redirect, type Href } from "expo-router";
import { useAuth } from "@bytesized/shared/app/auth";
import { entryFor } from "@bytesized/shared/app/prefs";
import { useResetting } from "@bytesized/shared/app/reset";
import { RESET } from "@bytesized/shared/doors";
import Screen from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { useCame } from "~/platform/link";
import { Page } from "~/ui/kit";

/** The front address leads on: to study for a member, and to the log-in page for everyone else. It is also where the app lands when the pages of an account close. */
export default function Start() {
  const { ready, member, user, admin } = useAuth(); const came = useCame(); const resetting = useResetting(); const to = resetting ? RESET : came.fromEmail ? "/login" : entryFor(member, ready, user, admin);
  return to ? <Redirect href={to as Href} /> : <Screen at="/" top="public"><Page><ListSkeleton rows={3} label="Opening ByteSized" /></Page></Screen>;
}
