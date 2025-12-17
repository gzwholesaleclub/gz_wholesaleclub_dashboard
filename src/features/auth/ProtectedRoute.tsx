// src/features/auth/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router";
import { useAuth } from "./AuthProvider";

export function ProtectedRoute() {
  const { session, loading } = useAuth();

  if (loading) return null; // or spinner
  if (!session) return <Navigate to="/auth/login" replace />;

  return <Outlet />;
}
