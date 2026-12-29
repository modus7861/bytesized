import { lazy, Suspense } from "react";
import { BrowserRouter, type Location, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@bytesized/shared/app/auth";
import RequireAuth from "./components/RequireAuth";
import { isFresh, useOnboarded } from "@bytesized/shared/app/onboarding";
import { entryFor } from "@bytesized/shared/app/prefs";
import { arrival } from "@bytesized/shared/app/supabase";
import { useTour } from "@bytesized/shared/app/tour";
import { isDoor } from "@bytesized/shared/doors";
import PublicShell from "./components/PublicShell";
import { page } from "./lib/page";
import Gate from "./components/Gate";
import Shell from "./components/Shell";
import Auth from "./pages/Auth";
import Confirm from "./pages/Confirm";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Views from "./components/Views";
import { ListSkeleton, PathsSkeleton } from "./components/Skeleton";

// Each page loads on its own, so the front page does not wait for the study material. All of them are cached for offline use.
const Paths = page(() => import("./pages/Paths")), Home = page(() => import("./pages/Home")), MapPage = page(() => import("./pages/Map")), Lesson = page(() => import("./pages/Lesson")), Play = page(() => import("./pages/Play")),
  Almanac = page(() => import("./pages/Almanac")), Recall = page(() => import("./pages/Recall")), Discuss = page(() => import("./pages/Discuss")), Account = page(() => import("./pages/Account")), CharacterPage = page(() => import("./pages/CharacterPage")), Squad = page(() => import("./pages/Squad")), Studio = page(() => import("./pages/Studio")), Console = page(() => import("./pages/Console")), ConsoleAccount = page(() => import("./pages/ConsoleAccount"));

/** Older links keep working, with their query, email tokens and return address. */
function Alias({ to }: { to: string }) { const { search, hash, state } = useLocation(); return <Navigate to={{ pathname: to, search, hash }} state={state} replace />; }

const Welcome = page(() => import("./pages/Welcome")), Tour = lazy(() => import("./components/Tour"));

/** The front address leads on: to study for a member, to the console for a super admin, and to the log-in page for everyone else (components/Gate.tsx). */
function Start() { const { ready, member, user, admin } = useAuth(); const to = arrival.fromEmail ? "/login" : entryFor(member, ready, user, admin); return to ? <Navigate to={to} replace /> : <main className="page"><ListSkeleton rows={3} label="Opening ByteSized" /></main>; }

/** A new account starts with its welcome, wherever its first link leads, until that is finished or skipped. */
function Guide({ at }: { at: string }) {
  const { user, id, admin } = useAuth(); const { on: started } = useTour(); const on = started && !admin; useOnboarded(id); const due = !!user && !admin && isFresh(user) && !on && at !== "/welcome" && !isDoor(at);
  return due ? <Navigate to="/welcome" replace /> : on ? <Suspense fallback={null}><Tour at={at} /></Suspense> : null;
}

const pages = (shown: Location) => <Gate at={shown}><Routes location={shown}>
    <Route element={<PublicShell />}>
      <Route path="/" element={<Start />} />
      <Route path="/login" element={<Auth />} /><Route path="/signup" element={<Auth />} /><Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password" element={<ResetPassword />} /><Route path="/auth/confirm" element={<Confirm />} /><Route path="/auth" element={<Alias to="/login" />} />
      <Route path="/welcome" element={<Suspense fallback={<main className="page"><ListSkeleton rows={3} label="Getting your welcome ready" /></main>}><Welcome /></Suspense>} />
      <Route path="/paths" element={<Suspense fallback={<PathsSkeleton />}><Paths /></Suspense>} /><Route path="/onboarding/paths" element={<Alias to="/paths" />} /><Route path="/paths/import" element={<Alias to="/paths" />} />
    </Route>
    <Route element={<Shell />}>
      <Route path="/home" element={<Home />} /><Route path="/map" element={<MapPage />} /><Route path="/menu" element={<Alias to="/map" />} />
      <Route path="/lesson/:n" element={<Lesson />} /><Route path="/play" element={<Play />} /><Route path="/drill" element={<Alias to="/home" />} />
      <Route path="/almanac" element={<Almanac />} /><Route path="/guide" element={<Alias to="/almanac" />} /><Route path="/recall" element={<Recall />} />
      <Route path="/character" element={<CharacterPage />} /><Route path="/discuss" element={<Discuss />} /><Route path="/account" element={<Account />} />
      <Route path="/squad" element={<Squad />} /><Route path="/leaderboard" element={<Alias to="/squad" />} /><Route path="/community" element={<Alias to="/squad" />} />
      <Route path="/admin" element={<RequireAuth><Studio /></RequireAuth>} />
      <Route path="/console" element={<Console />} /><Route path="/console/:id" element={<ConsoleAccount />} />
    </Route>
    <Route path="*" element={<Navigate to="/home" replace />} />
  </Routes><Guide at={shown.pathname} /></Gate>;

export default function App() { return <BrowserRouter><AuthProvider><Views>{pages}</Views></AuthProvider></BrowserRouter>; }
