import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, RequireAuth } from "./lib/auth";
import Shell from "./components/Shell";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import Drill from "./pages/Drill";
import Discuss from "./pages/Discuss";
import Guide from "./pages/Guide";
import CharacterPage from "./pages/CharacterPage";
import { StudioSkeleton } from "./components/Skeleton";

const Admin = lazy(() => import("./pages/Admin")); // staff only, so learners do not load the validator

export default function App() {
  return <BrowserRouter><AuthProvider><Routes>
    <Route element={<Shell />}>
      <Route path="/drill" element={<Drill />} />
      <Route path="/character" element={<CharacterPage />} />
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/auth" element={<Auth />} /><Route path="/login" element={<Auth />} /><Route path="/signup" element={<Auth />} />
      <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/discuss" element={<Discuss />} />
      <Route path="/admin" element={<RequireAuth><Suspense fallback={<main className="page"><StudioSkeleton label="Loading the Content Studio" /></main>}><Admin /></Suspense></RequireAuth>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}
