import { useParams, Link } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { useOrder, useOrderStripePayments } from "@/features/order/useOrders";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// import { ConfirmDialog } from "@/components/ui/confirm-dialog";
// import { useState } from "react";
import {
  ArrowLeft,
  ShoppingCart,
  CreditCard,
  Receipt,
} from "lucide-react";
import { generateOrderReceipt } from "@/utils/orderReceipt";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateLong } from "@/utils/date";
import { formatUSD } from "@/utils/currency";
import { StripePaymentTable } from "@/features/stripe_payments/StripePaymentTable";
import { stripePaymentColumns } from "@/features/stripe_payments/stripePaymentColumns";

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, error } = useOrder(id);
  const { data: stripePayments, isLoading: paymentsLoading } = useOrderStripePayments(id);
  // const cancelOrder = useCancelOrder();
  // const [showCancelDialog, setShowCancelDialog] = useState(false);

  // const handleCancelOrder = () => {
  //   if (order && id) {
  //     cancelOrder.mutate({
  //       orderId: id
  //     });
  //   }
  // };

  // const handleConfirmCancel = () => {
  //   handleCancelOrder();
  //   setShowCancelDialog(false);
  // };

  // Check if order can be cancelled (only pending or confirmed orders)
  // const canCancelOrder = order?.status === 'pending' || order?.status === 'confirmed_by_agent';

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

  if (error || !order) {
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
      case "ready_to_pickup":
        return "bg-cyan-100 text-cyan-800";
      case "out_for_delivery":
        return "bg-indigo-100 text-indigo-800";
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
      case "ready_to_pickup":
        return "Ready to Pickup";
      case "out_for_delivery":
        return "Out for Delivery";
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
        return order?.fulfillment_type === "delivery" ? "Cash on Delivery" : "Cash at Pickup";
      case "card":
        return "Card";
      default:
        return method;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "initiated":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "refunded":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatPaymentStatus = (status: string) => {
    switch (status) {
      case "success":
        return "Paid";
      case "initiated":
        return "Pending";
      case "failed":
        return "Failed";
      case "refunded":
        return "Refunded";
      default:
        return status ? status.charAt(0).toUpperCase() + status.slice(1) : "N/A";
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
                <Button variant="outline" onClick={() => generateOrderReceipt(order)}>
                  <Receipt className="h-4 w-4 mr-2" />
                  Download Receipt
                </Button>
                {/* {canCancelOrder && (
                  <Button
                    variant="destructive"
                    onClick={() => setShowCancelDialog(true)}
                    disabled={cancelOrder.isPending}
                  >
                    <X className="h-4 w-4 mr-2" />
                    {cancelOrder.isPending ? "Cancelling..." : "Cancel Order"}
                  </Button>
                )} */}
              </div>

              <div className="space-y-8">
                {/* Order Details - Single Section with Subsections */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="bg-blue-100 rounded-lg p-3 mr-4">
                          <ShoppingCart className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">
                            Order Details
                          </h2>
                          <p className="mt-1 text-sm text-gray-600">
                            {order.order_number} - {formatDateLong(order.created_at || "")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getOrderStatusColor(order.status || "")}>
                          {formatOrderStatus(order.status || "")}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5 space-y-8">
                    {/* Order Information Subsection */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-200">Order Information</h3>
                      <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Customer</dt>
                          <dd className="mt-1 text-sm text-gray-900">
                            {order.customer_name || "N/A"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">
                            {order.fulfillment_type === "delivery" ? "Fulfilled from" : "Pickup Location"}
                          </dt>
                          <dd className="mt-1 text-sm text-gray-900">
                            {order.pickup_location_name || "N/A"}
                          </dd>
                        </div>
                        {order.fulfillment_type === "delivery" && (
                          <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">
                              Deliver to{order.delivery_zone_name ? ` (${order.delivery_zone_name})` : ""}
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                              {order.delivery_address || "N/A"}
                              {order.delivery_lat != null && order.delivery_lng != null && (
                                <>
                                  {" "}
                                  <a
                                    className="text-blue-600 underline"
                                    target="_blank"
                                    rel="noreferrer"
                                    href={`https://www.openstreetmap.org/?mlat=${order.delivery_lat}&mlon=${order.delivery_lng}#map=17/${order.delivery_lat}/${order.delivery_lng}`}
                                  >
                                    View on map
                                  </a>
                                </>
                              )}
                              {order.delivery_notes && (
                                <span className="block text-gray-500">Notes: {order.delivery_notes}</span>
                              )}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Payment Method</dt>
                          <dd className="mt-1">
                            <Badge className={getPaymentMethodColor(order.payment_method || "")}>
                              {formatPaymentMethod(order.payment_method || "")}
                            </Badge>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Order Status</dt>
                          <dd className="mt-1">
                            <Badge className={getOrderStatusColor(order.status || "")}>
                              {formatOrderStatus(order.status || "")}
                            </Badge>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Payment Status</dt>
                          <dd className="mt-1">
                            <Badge className={getPaymentStatusColor(order.payment_status || "")}>
                              {formatPaymentStatus(order.payment_status || "")}
                            </Badge>
                          </dd>
                        </div>
                        {order.status === 'rejected' && order.rejected_reason && (
                          <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-red-600 flex items-center gap-2">
                              Reject Reason
                            </dt>
                            <dd className="mt-1 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-900">
                              {order.rejected_reason}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* Order Items Subsection */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-200">Order Items</h3>
                      {order.items && Array.isArray(order.items) && order.items.length > 0 ? (
                        <div className="space-y-4">
                          {(order.items as any[]).map((item: any, index: number) => (
                            <div
                              key={item.order_item_id || index}
                              className={`flex items-center space-x-4 p-4 border rounded-lg ${item.removed_by_agent
                                ? 'border-red-200 bg-red-50'
                                : 'border-gray-200'
                                }`}
                            >
                              <img
                                src={item.image_url}
                                alt={item.product_name_en || item.product_name_fr || 'Product'}
                                className={`h-16 w-16 object-cover rounded-md ${item.removed_by_agent ? 'opacity-50' : ''
                                  }`}
                                onError={(e) => {
                                  e.currentTarget.src = '/placeholder-product.png';
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className={`text-sm font-medium truncate ${item.removed_by_agent
                                    ? 'text-red-700 line-through'
                                    : 'text-gray-900'
                                    }`}>
                                    {item.product_name_en || item.product_name_fr || 'Unknown Product'}
                                  </h4>
                                  {item.removed_by_agent && (
                                    <Badge variant="destructive" className="text-xs">
                                      Removed by Agent
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">
                                  Quantity: {item.quantity}
                                </p>
                                {item.tax_amount > 0 && (
                                  <p className="text-sm text-gray-500">
                                    Tax: {formatUSD(item.tax_amount)}
                                  </p>
                                )}
                                {item.removed_by_agent && item.removal_reason && (
                                  <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded">
                                    <p className="text-xs font-medium text-red-800">Removal Reason:</p>
                                    <p className="text-xs text-red-700">{item.removal_reason}</p>
                                  </div>
                                )}
                              </div>
                              <div className="text-right">
                                <p className={`text-sm font-medium ${item.removed_by_agent
                                  ? 'text-red-700 line-through'
                                  : 'text-gray-900'
                                  }`}>
                                  {formatUSD(item.price_at_purchase)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  per item
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                          <p className="text-sm">No items found in this order</p>
                        </div>
                      )}
                    </div>

                    {/* Billing Summary Subsection */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4 pb-2 border-b border-gray-200">Billing Summary</h3>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <dl className="space-y-3">
                          <div className="flex justify-between items-center py-2 border-b border-gray-200">
                            <dt className="text-sm text-gray-600">Subtotal</dt>
                            <dd className="text-sm font-medium text-gray-900">
                              {order.subtotal_amount ? formatUSD(order.subtotal_amount) : '-'}
                            </dd>
                          </div>

                          <div className="flex justify-between items-center py-2 border-b border-gray-200">
                            <dt className="text-sm text-gray-600">Tax</dt>
                            <dd className="text-sm font-medium text-gray-900">
                              {order.tax_amount ? formatUSD(order.tax_amount) : '$0.00'}
                            </dd>
                          </div>

                          {order.fulfillment_type === "delivery" && (
                            <div className="flex justify-between items-center py-2 border-b border-gray-200">
                              <dt className="text-sm text-gray-600">Delivery fee</dt>
                              <dd className="text-sm font-medium text-gray-900">
                                {formatUSD(order.delivery_fee ?? 0)}
                              </dd>
                            </div>
                          )}

                          <div className="flex justify-between items-center py-3">
                            <dt className="text-base font-semibold text-gray-900">Total Amount</dt>
                            <dd className="text-base font-bold text-gray-900 text-lg">
                              {order.total_amount ? formatUSD(order.total_amount) : '$0.00'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Stripe Payment History Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-cyan-50 to-blue-50">
                    <div className="flex items-center">
                      <div className="bg-cyan-100 rounded-lg p-3 mr-4">
                        <CreditCard className="h-6 w-6 text-cyan-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Payment History
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          View all Stripe transactions for this order
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-6">
                    <div className="space-y-4">
                      <StripePaymentTable
                        columns={stripePaymentColumns.filter((col: any) =>
                          col.accessorKey !== "profiles.full_name" &&
                          col.accessorKey !== "order.order_number"
                        )}
                        data={stripePayments || []}
                        isLoading={paymentsLoading}
                      />
                    </div>
                  </div>
                </section>

                {/* <ConfirmDialog
                  open={showCancelDialog}
                  onOpenChange={setShowCancelDialog}
                  title="Cancel Order"
                  description={`Are you sure you want to cancel order ${order.order_number}? This action cannot be undone.`}
                  confirmText="Cancel Order"
                  cancelText="Keep Order"
                  onConfirm={handleConfirmCancel}
                  variant="destructive"
                /> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetailPage;
