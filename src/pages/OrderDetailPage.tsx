import { useParams, Link } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { useOrder } from "@/features/order/useOrders";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ShoppingCart
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateLong } from "@/utils/date";
import type { Tables } from "@/types/supabase";

type Order = Tables<"orders">;
type OrderWithRelations = Order & {
  profiles?: {
    full_name: string | null;
  };
  pickup_locations?: {
    name: string;
    address: string;
  };
};

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error } = useOrder(id);

  // Type assertion to handle the relations from the query
  const orderWithRelations = order as OrderWithRelations;

  if (isLoading) {
    return (
      <>
        <SiteHeader title="Order Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="space-y-6">
                  <Skeleton className="h-8 w-32" />
                  <div className="grid gap-6 md:grid-cols-2">
                    <Skeleton className="h-64" />
                    <Skeleton className="h-64" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !orderWithRelations) {
    return (
      <>
        <SiteHeader title="Order Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Order not found
                  </h3>
                  <p className="text-gray-500 mb-4">
                    The order you're looking for doesn't exist or has been
                    deleted.
                  </p>
                  <Button asChild>
                    <Link to="/dashboard/orders">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Orders
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "confirmed_by_agent":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case "points":
        return "bg-purple-100 text-purple-800";
      case "cash_at_pickup":
        return "bg-green-100 text-green-800";
      case "card":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatOrderStatus = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "confirmed_by_agent":
        return "Confirmed";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  const formatPaymentMethod = (method: string) => {
    switch (method) {
      case "points":
        return "Points";
      case "cash_at_pickup":
        return "Cash at Pickup";
      case "card":
        return "Card";
      default:
        return method;
    }
  };

  return (
    <>
      <SiteHeader title="Order Details" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              {/* Header Actions */}
              <div className="flex justify-between items-start mb-6">
                <Button variant="outline" asChild>
                  <Link to="/dashboard/orders">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Orders
                  </Link>
                </Button>
              </div>

              <div className="space-y-8">
                {/* Order Details Card */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="bg-blue-100 rounded-lg p-3 mr-4">
                          <ShoppingCart className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">
                            Order Information
                          </h2>
                          <p className="mt-1 text-sm text-gray-600">
                            {orderWithRelations.order_number}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getOrderStatusColor(orderWithRelations.status || "")}>
                          {formatOrderStatus(orderWithRelations.status || "")}
                        </Badge>
                        <Badge className={getPaymentMethodColor(orderWithRelations.payment_method || "")}>
                          {formatPaymentMethod(orderWithRelations.payment_method || "")}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Customer
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {orderWithRelations.profiles?.full_name || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Pickup Location
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {orderWithRelations.pickup_locations?.name || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Payment Method
                        </dt>
                        <dd className="mt-1">
                          <Badge
                            className={getPaymentMethodColor(
                              orderWithRelations.payment_method || ""
                            )}
                          >
                            {formatPaymentMethod(orderWithRelations.payment_method || "")}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Order Date
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {formatDateLong(orderWithRelations.created_at || "")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Total Amount
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 font-semibold">
                          ${orderWithRelations.total_amount ? parseFloat(orderWithRelations.total_amount.toString()).toFixed(2) : '$0.00'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Points Redeemed
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900 font-semibold">
                          {orderWithRelations.total_points_redeemed?.toLocaleString() || '0'} points
                        </dd>
                      </div>
                    </dl>
                  </div>
                </section>

                {/* Order Items Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-amber-50">
                    <div className="flex items-center">
                      <div className="bg-orange-100 rounded-lg p-3 mr-4">
                        <ShoppingCart className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Order Items
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          View items included in this order
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-6">
                    <div className="text-center py-8 text-gray-500">
                      <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm">Order items would be displayed here</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Integration with order items table can be added later
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetailPage;
