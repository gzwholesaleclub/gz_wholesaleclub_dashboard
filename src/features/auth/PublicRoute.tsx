// src/features/auth/PublicRoute.tsx
import { Navigate, Outlet } from "react-router";
import { useAuth } from "./AuthProvider";

export function PublicRoute() {
  const { session, loading } = useAuth();

  if (loading) return null; // or spinner

  // 🚫 Logged-in users should not see login/register
  if (session) return <Navigate to="/" replace />;

  return <Outlet />;
}
