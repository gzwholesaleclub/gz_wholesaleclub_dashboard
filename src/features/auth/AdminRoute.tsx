import { Navigate, Outlet } from "react-router";
import { Loader2 } from "lucide-react";
import { useAuth } from "./AuthProvider";


export default function AdminRoute() {
  const { session, loading, isAdmin } = useAuth();

  // While checking session
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <p>Verifying admin access...</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  // ✅ If admin: render all nested admin routes
  return <Outlet />;
}