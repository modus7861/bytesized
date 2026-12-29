import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ListSkeleton } from "../components/Skeleton";
import { useAuth } from "@bytesized/shared/app/auth";
import { finishOnboarding, isFresh } from "@bytesized/shared/app/onboarding";
import { afterTour, startTour } from "@bytesized/shared/app/tour";
import { homeFor } from "@bytesized/shared/app/prefs";
import { play } from "../lib/sound";
import { Builder } from "./CharacterPage";

/** The first thing after signing up: make a character, then let it show you around. */
export default function Welcome() {
  const { ready, member, id, name, user } = useAuth(); const nav = useNavigate(); const [left, setLeft] = useState(false);
  if (!ready && member) return <main className="page"><ListSkeleton rows={3} label="Getting your welcome ready" /></main>;
  if (!user) return <Navigate to={member ? "/home" : "/signup"} replace />;
  if (!left && !isFresh(user)) return <Navigate to={homeFor(user, false)} replace />;
  const skip = () => { setLeft(true); finishOnboarding(id); play("page"); nav(afterTour(), { replace: true }); };
  return <main className="page wide"><div className="space-y-3"><h1 className="title break-words">{name ? `Welcome, ${name}` : "Welcome to ByteSized"}</h1><p className="max-w-prose">First, make your study partner. It cheers you on, keeps you honest and shows you around next. You can change it at any time.</p></div>
    <Builder actions={<><button className="btn btn-primary" onClick={() => { play("ready"); startTour(); nav("/home"); }}>Start the tour</button><button className="btn" onClick={skip}>Skip the tour</button></>} /></main>;
}
