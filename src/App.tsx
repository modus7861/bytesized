import { Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { AuthProvider, RequireAuth } from "./lib/auth";
import PublicShell from "./components/PublicShell";
import { page } from "./lib/page";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import Drill from "./pages/Drill";
import Discuss from "./pages/Discuss";
import Guide from "./pages/Guide";
import CharacterPage from "./pages/CharacterPage";
import { LandingSkeleton, ListSkeleton, PathsSkeleton, StudioSkeleton } from "./components/Skeleton";

const Admin = page(() => import("./pages/Admin")); // staff only, so learners do not load the validator
// Read before study, not during it, so practice does not wait for them.
const Landing = page(() => import("./pages/Landing"));
const Paths = page(() => import("./pages/Paths"));
const ImportPointers = page(() => import("./pages/ImportPointers"));

/** Older links keep working, with their query, email tokens and return address. */
function Alias({ to }: { to: string }) { const { search, hash, state } = useLocation(); return <Navigate to={{ pathname: to, search, hash }} state={state} replace />; }

/** A new page opens at its top. Going back keeps the place the browser remembers. */
function ScrollTop() { const { pathname } = useLocation(); const how = useNavigationType(); useLayoutEffect(() => { if (how !== "POP") window.scrollTo(0, 0); }, [pathname, how]); return null; }

export default function App() {
  return <BrowserRouter><AuthProvider><ScrollTop /><Routes>
    <Route element={<PublicShell />}>
      <Route path="/" element={<Suspense fallback={<LandingSkeleton />}><Landing /></Suspense>} />
      <Route path="/login" element={<Auth key="login" />} /><Route path="/signup" element={<Auth key="signup" />} /><Route path="/auth" element={<Alias to="/login" />} />
      <Route path="/paths" element={<Suspense fallback={<PathsSkeleton />}><Paths /></Suspense>} /><Route path="/onboarding/paths" element={<Alias to="/paths" />} />
      <Route path="/paths/import" element={<Suspense fallback={<main className="page"><ListSkeleton label="Opening the importer" /></main>}><ImportPointers /></Suspense>} />
    </Route>
    <Route element={<Shell />}>
      <Route path="/drill" element={<Drill />} />
      <Route path="/character" element={<CharacterPage />} />
      <Route path="/home" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/discuss" element={<Discuss />} />
      <Route path="/admin" element={<RequireAuth><Suspense fallback={<main className="page"><StudioSkeleton label="Loading the Content Studio" /></main>}><Admin /></Suspense></RequireAuth>} />
    </Route>
    <Route path="*" element={<Navigate to="/home" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}
