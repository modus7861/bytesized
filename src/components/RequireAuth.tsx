import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@bytesized/shared/app/auth";
import { ListSkeleton } from "./Skeleton";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, member, user } = useAuth(); const loc = useLocation();
  if (!ready) return <main className="page"><ListSkeleton rows={3} label="Checking your session" /></main>;
  if (!user && member) return <main className="page"><h1 className="title">This page needs a connection</h1><p>You are still logged in on this device. Your account could not be reached just now, so try again when you have signal.</p><Link className="btn btn-primary action" to="/home">Back to Home</Link></main>;
  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  return <>{children}</>;
}
