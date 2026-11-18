import { createBrowserRouter, Navigate } from "react-router";
import { lazy } from "react";
import AuthLayout from "./layout/AuthLayout";
import DashboardLayout from "./layout/DashboardLayout";
import AdminRoute from "./features/auth/AdminRoute";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const BannersPage = lazy(() => import("./pages/BannersPage"));
const ProductOffersPage = lazy(() => import("./pages/ProductOffersPage"));
const BrandsPage = lazy(() => import("./pages/BrandsPage"));
const CustomersPage = lazy(() => import("./pages/CustomersPage"));
const CustomerDetailPage = lazy(() => import("./pages/CustomerDetailPage"));
const AgentsPage = lazy(() => import("./pages/AgentsPage"));
const PickupLocationsPage = lazy(() => import("./pages/PickupLocationsPage"));
const DeliveryZonesPage = lazy(() => import("./pages/DeliveryZonesPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const OrderDetailPage = lazy(() => import("./pages/OrderDetailPage"));
const TransactionsPage = lazy(() => import("./pages/TransactionsPage"));
const ReferralPage = lazy(() => import("./pages/ReferralPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const MembershipPaymentsPage = lazy(() => import("./pages/MembershipPaymentsPage"));
// const ChargesConfigPage = lazy(() => import("./pages/ChargesConfigPage"));
const TaxesPage = lazy(() => import("./pages/TaxesPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const StripePaymentsPage = lazy(() => import("./pages/StripePaymentsPage"));
const WebhookLogsPage = lazy(() => import("./pages/WebhookLogsPage"));
const MembershipConfigPage = lazy(() => import("./pages/MembershipConfigPage"));
const EmailVerifiedPage = lazy(() => import("./pages/EmailVerifiedPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
// const PrepayPlansPage = lazy(() => import("./pages/PrepayPlansPage"));
// const PrepayPlanDetailPage = lazy(() => import("./pages/PrepayPlanDetailPage"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard/home" replace />,
  },
  {
    path: "dashboard",
    element: <AdminRoute />,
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
            path: "banners",
            element: <BannersPage />,
          },
          {
            path: "product-offers",
            element: <ProductOffersPage />,
          },
          {
            path: "brands",
            element: <BrandsPage />,
          },
          {
            path: "customers",
            element: <CustomersPage />,
          },
          {
            path: "customers/:id",
            element: <CustomerDetailPage />,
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
            path: "pickup-locations/:id/delivery-zones",
            element: <DeliveryZonesPage />,
          },
          {
            path: "orders",
            element: <OrdersPage />,
          },
          {
            path: "orders/:id",
            element: <OrderDetailPage />,
          },
          {
            path: "point-transactions",
            element: <TransactionsPage />,
          },
          {
            path: "referrals",
            element: <ReferralPage />,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
          },
          {
            path: "membership-payments",
            element: <MembershipPaymentsPage />,
          },
          // {
          //   path: "charges-config",
          //   element: <ChargesConfigPage />,
          // },
          {
            path: "taxes",
            element: <TaxesPage />,
          },
          {
            path: "reports",
            element: <ReportsPage />,
          },
          {
            path: "stripe-payments",
            element: <StripePaymentsPage />,
          },
          {
            path: "webhook-logs",
            element: <WebhookLogsPage />,
          },
          // {
          //   path: "prepay-plans",
          //   element: <PrepayPlansPage />,
          // },
          // {
          //   path: "prepay-plans/:id",
          //   element: <PrepayPlanDetailPage />,
          // },
          {
            path: "membership-config",
            element: <MembershipConfigPage />,
          },
        ],
      },
    ],
  },
  {
    path: "/",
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
            path: "email-verified",
            element: <EmailVerifiedPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;
