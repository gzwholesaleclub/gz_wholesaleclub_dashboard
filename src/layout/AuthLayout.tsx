import { Outlet, Navigate } from "react-router";
import { useAuth } from "@/features/auth/AuthProvider";

const AuthLayout = () => {
  const { session } = useAuth();

  // Redirect logged-in users away from auth pages
  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
};

export default AuthLayout;
