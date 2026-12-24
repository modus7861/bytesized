import { Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { AuthProvider, RequireAuth } from "./lib/auth";
import PublicShell from "./components/PublicShell";
import { page } from "./lib/page";
import Shell from "./components/Shell";
import Auth from "./pages/Auth";
import { LandingSkeleton, ListSkeleton, PathsSkeleton } from "./components/Skeleton";

// Each page loads on its own, so the front page does not wait for the study material. All of them are cached for offline use.
const Landing = page(() => import("./pages/Landing")), Paths = page(() => import("./pages/Paths")), Home = page(() => import("./pages/Home")), MapPage = page(() => import("./pages/Map")), Lesson = page(() => import("./pages/Lesson")), Play = page(() => import("./pages/Play")),
  Almanac = page(() => import("./pages/Almanac")), Recall = page(() => import("./pages/Recall")), Discuss = page(() => import("./pages/Discuss")), Account = page(() => import("./pages/Account")), CharacterPage = page(() => import("./pages/CharacterPage")), Squad = page(() => import("./pages/Squad")), Studio = page(() => import("./pages/Studio"));

/** Older links keep working, with their query, email tokens and return address. */
function Alias({ to }: { to: string }) { const { search, hash, state } = useLocation(); return <Navigate to={{ pathname: to, search, hash }} state={state} replace />; }

/** A new page opens at its top. Going back keeps the place the browser remembers. */
function ScrollTop() { const { pathname } = useLocation(); const how = useNavigationType(); useLayoutEffect(() => { if (how !== "POP") window.scrollTo(0, 0); }, [pathname, how]); return null; }
const wait = <main className="page"><ListSkeleton label="Opening" /></main>;

export default function App() {
  return <BrowserRouter><AuthProvider><ScrollTop /><Routes>
    <Route element={<PublicShell />}>
      <Route path="/" element={<Suspense fallback={<LandingSkeleton />}><Landing /></Suspense>} />
      <Route path="/login" element={<Auth key="login" />} /><Route path="/signup" element={<Auth key="signup" />} /><Route path="/auth" element={<Alias to="/login" />} />
      <Route path="/paths" element={<Suspense fallback={<PathsSkeleton />}><Paths /></Suspense>} /><Route path="/onboarding/paths" element={<Alias to="/paths" />} /><Route path="/paths/import" element={<Alias to="/paths" />} />
    </Route>
    <Route element={<Shell wait={wait} />}>
      <Route path="/home" element={<Home />} /><Route path="/map" element={<MapPage />} /><Route path="/menu" element={<Alias to="/map" />} />
      <Route path="/lesson/:n" element={<Lesson />} /><Route path="/play" element={<Play />} /><Route path="/drill" element={<Alias to="/home" />} />
      <Route path="/almanac" element={<Almanac />} /><Route path="/guide" element={<Alias to="/almanac" />} /><Route path="/recall" element={<Recall />} />
      <Route path="/character" element={<CharacterPage />} /><Route path="/discuss" element={<Discuss />} /><Route path="/account" element={<Account />} />
      <Route path="/squad" element={<Squad />} /><Route path="/leaderboard" element={<Alias to="/squad" />} /><Route path="/community" element={<Alias to="/squad" />} />
      <Route path="/admin" element={<RequireAuth><Studio /></RequireAuth>} />
    </Route>
    <Route path="*" element={<Navigate to="/home" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}
