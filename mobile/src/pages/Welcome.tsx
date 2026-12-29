import { Redirect, type Href } from "expo-router";
import { useState } from "react";
import { useAuth } from "@bytesized/shared/app/auth";
import { finishOnboarding, isFresh } from "@bytesized/shared/app/onboarding";
import { homeFor } from "@bytesized/shared/app/prefs";
import { afterTour, startTour } from "@bytesized/shared/app/tour";
import Screen from "~/parts/Screen";
import { ListSkeleton } from "~/parts/Skeleton";
import { Btn, go, H1, Page, T, V } from "~/ui/kit";
import { play } from "~/ui/sound";
import { Builder } from "./CharacterPage";

/** The first thing after signing up: make a character, then let it show you around. */
export default function Welcome() {
  const { ready, member, id, name, user } = useAuth(); const [left, setLeft] = useState(false);
  if (!ready && member) return <Screen at="/welcome" top="public"><Page><ListSkeleton rows={3} label="Getting your welcome ready" /></Page></Screen>; if (left) return null;
  if (!user) return <Redirect href={member ? "/home" : "/signup"} />; if (!isFresh(user)) return <Redirect href={homeFor(user, false) as Href} />;
  const skip = () => { setLeft(true); finishOnboarding(id); play("page"); go(afterTour(), "replace"); };
  return <Screen at="/welcome" top="public" dock={<V c="gap-2"><Btn c="btn-primary" onPress={() => { play("ready"); setLeft(true); startTour(); go("/home", "replace"); }}>Start the tour</Btn><Btn onPress={skip}>Skip the tour</Btn></V>}><Page><V c="gap-3"><H1>{name ? `Welcome, ${name}` : "Welcome to ByteSized"}</H1><T>First, make your study partner. It cheers you on, keeps you honest and shows you around next. You can change it at any time.</T></V><Builder welcome /></Page></Screen>;
}
