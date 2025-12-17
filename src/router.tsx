import { createBrowserRouter, Navigate } from "react-router";
import { lazy } from "react";
import AuthLayout from "./layout/AuthLayout";
import DashboardLayout from "./layout/DashboardLayout";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { PublicRoute } from "./features/auth/PublicRoute";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const CustomersPage = lazy(() => import("./pages/CustomersPage"));
const AgentsPage = lazy(() => import("./pages/AgentsPage"));
const PickupLocationsPage = lazy(() => import("./pages/PickupLocationsPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const TransactionsPage = lazy(() => import("./pages/TransactionsPage"));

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
            element: <DashboardPage />,
          },
          {
            path: "products",
            element: <ProductsPage />,
          },
          {
            path: "categories",
            element: <CategoriesPage />,
          },
          {
            path: "customers",
            element: <CustomersPage />,
          },
          {
            path: "agents",
            element: <AgentsPage />,
          },
          {
            path: "pickup-locations",
            element: <PickupLocationsPage />,
          },
          {
            path: "orders",
            element: <OrdersPage />,
          },
          {
            path: "transactions",
            element: <TransactionsPage />,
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
          }
        ],
      },
    ],
  },
]);

export default router;
