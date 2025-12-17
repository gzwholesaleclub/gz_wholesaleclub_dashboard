import { createBrowserRouter, Navigate } from "react-router";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import DashboardLayout from "./layout/DashboardLayout";
import ProductsPage from "./pages/ProductsPage";
import AuthLayout from "./layout/AuthLayout";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { PublicRoute } from "./features/auth/PublicRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard/home" replace />,
  },
  {
    path: "dashboard",
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="home" />,
          },
          {
            path: "home",
            element: <HomePage />,
          },
          {
            path: "books",
            element: <ProductsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "auth",
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="login" />,
          },
          {
            path: "login",
            element: <LoginPage />,
          },
          {
            path: "register",
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },
]);

export default router;
