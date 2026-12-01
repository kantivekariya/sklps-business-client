import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PageSpinner } from "@/common/spinner";
import { useUserAuth } from "./user-auth-context";

/** Sends visitors who are not logged in to the login page, then back here afterwards. */
export function RequireUser({ children }: { children: ReactNode }) {
  const { user, loading } = useUserAuth();
  const { pathname, search } = useLocation();

  if (loading) return <PageSpinner />;
  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  }
  return <>{children}</>;
}
