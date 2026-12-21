import { useParams, Link } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { useCustomer } from "@/features/customer/useCustomers";
import { useBlockUnblockUser } from "@/features/auth/useBlockUnblockUser";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import {
  ArrowLeft,
  User,
  Users,
  ShoppingCart,
  Coins,
  Ban,
  UserCheck,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useReferrals } from "@/features/referral/useReferrals";
import { ReferralTable } from "@/features/referral/referralTable";
import { ReferralPagination } from "@/features/referral/referralPagination";
import { ReferralColumns } from "@/features/referral/referralColumns";
import { useOrders } from "@/features/order/useOrders";
import { OrderTable } from "@/features/order/OrderTable";
import { OrderColumns } from "@/features/order/OrderColumns";
import { usePointTransactions } from "@/features/point_transactions/usePointTransactions";
import { PointTransactionTable } from "@/features/point_transactions/PointTransactionTable";
import { PointTransactionColumns } from "@/features/point_transactions/pointTransactionColumns";
import { formatDateLong } from "@/utils/date";
import { useMembershipPayments } from "@/features/membership_payments/useMembershipPayments";
import { MembershipPaymentTable } from "@/features/membership_payments/membershipPaymentTable";
import { MembershipPaymentColumns } from "@/features/membership_payments/membershipPaymentColumns";
import { PAGE_SIZE } from "@/utils/constants";
import { ApplyCouponDialog } from "@/features/customer/ApplyCouponDialog";
import { CompleteRegistrationDialog } from "@/features/customer/CompleteRegistrationDialog";

const CustomerDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading, error, refetch: refetchCustomer, isFetching: isFetchingCustomer } = useCustomer(id);
  const { data: referralsData, isLoading: referralsLoading, refetch: refetchReferrals, isFetching: isFetchingReferrals } = useReferrals(id);
  const { data: ordersData, isLoading: ordersLoading, refetch: refetchOrders, isFetching: isFetchingOrders } = useOrders(id);
  const { data: pointTransactionsData, isLoading: pointTransactionsLoading, refetch: refetchPointTransactions, isFetching: isFetchingPointTransactions } =
    usePointTransactions(id);
  const { data: membershipData, isLoading: membershipLoading, refetch: refetchMembership, isFetching: isFetchingMembership } =
    useMembershipPayments(id);
  const blockUnblockUser = useBlockUnblockUser();
  const [showBlockDialog, setShowBlockDialog] = useState(false);

  const handleToggleBlock = () => {
    if (customer && id) {
      blockUnblockUser.mutate({
        user_id: customer.id,
        action: (customer as any).blocked ? "unblock" : "block",
      });
    }
  };

  const handleConfirmBlock = () => {
    handleToggleBlock();
    setShowBlockDialog(false);
  };

  if (isLoading) {
    return (
      <>
        <SiteHeader title="Customer Details" />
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

  if (error || !customer) {
    return (
      <>
        <SiteHeader title="Customer Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Customer not found
                  </h3>
                  <p className="text-gray-500 mb-4">
                    The customer you're looking for doesn't exist or has been
                    deleted.
                  </p>
                  <Button asChild>
                    <Link to="/dashboard/customers">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Customers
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


  const getMembershipStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "pending_payment":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getMembershipTypeColor = (type: string) => {
    switch (type) {
      case "regular":
        return "bg-blue-100 text-blue-800";
      case "silver_prepay":
        return "bg-purple-100 text-purple-800";
      case "gold_prepay":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatMembershipStatus = (status: string) => {
    switch (status) {
      case "pending_payment":
        return "Pending Payment";
      case "active":
        return "Active";
      case "expired":
        return "Expired";
      case "cancelled":
        return "Cancelled";
      default:
        return "Unknown";
    }
  };

  const formatMembershipType = (type: string) => {
    switch (type) {
      case "regular":
        return "Regular";
      case "silver_prepay":
        return "Silver Prepay";
      case "gold_prepay":
        return "Gold Prepay";
      default:
        return "None";
    }
  };

  return (
    <>
      <SiteHeader title="Customer Details" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              {/* Header Actions */}
              <div className="flex justify-between items-start mb-6">
                <Button variant="outline" asChild>
                  <Link to="/dashboard/customers">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Customers
                  </Link>
                </Button>
                <div className="flex space-x-2">
                  {/* <CustomerForm id={customer.id}>
                    <Button>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Customer
                    </Button>
                  </CustomerForm> */}
                  {!customer.is_registered && <CompleteRegistrationDialog key={customer.id} customer={customer} />}
                  {customer.is_registered && customer.membership_status !== "active" && (
                    <ApplyCouponDialog customerId={customer.id} customerName={customer.full_name} />
                  )}
                  <Button
                    variant={
                      (customer as any).blocked ? "default" : "destructive"
                    }
                    onClick={() => setShowBlockDialog(true)}
                    disabled={blockUnblockUser.isPending}
                    className={
                      (customer as any).blocked
                        ? "bg-green-600 hover:bg-green-700 text-white"
                        : ""
                    }
                  >
                    {(customer as any).blocked ? (
                      <UserCheck className="h-4 w-4 mr-2" />
                    ) : (
                      <Ban className="h-4 w-4 mr-2" />
                    )}
                    {blockUnblockUser.isPending
                      ? (customer as any).blocked
                        ? "Unblocking..."
                        : "Banning..."
                      : (customer as any).blocked
                      ? "Unblock User"
                      : "Block User"}
                  </Button>
                </div>
              </div>

              <ConfirmDialog
                open={showBlockDialog}
                onOpenChange={setShowBlockDialog}
                title={(customer as any).blocked ? "Unblock User" : "Block User"}
                description={`Are you sure you want to ${(customer as any).blocked ? "unblock" : "block"} "${customer.full_name}"? ${(customer as any).blocked ? "This will restore their access to the application." : "This will prevent them from accessing the application."}`}
                confirmText={(customer as any).blocked ? "Unblock" : "Block"}
                cancelText="Cancel"
                onConfirm={handleConfirmBlock}
                variant={(customer as any).blocked ? "default" : "destructive"}
              />

              <div className="space-y-8">
                {/* App-Specific Information Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">Summary Information</h3>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-gray-400 hover:text-primary transition-colors"
                      onClick={() => refetchCustomer()}
                      disabled={isFetchingCustomer}
                    >
                      <RefreshCw className={`h-4 w-4 ${isFetchingCustomer ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                  <div className="px-6 py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Full Name
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.full_name || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Email
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.email || "N/A"}
                        </dd>
                      </div>
                      
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Phone
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.phone || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Membership ID
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.membership_id || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Total Points
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.total_points?.toLocaleString() || "0"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Membership Status
                        </dt>
                        <dd className="mt-1">
                          <Badge
                            className={getMembershipStatusColor(
                              customer.membership_status || ""
                            )}
                          >
                            {formatMembershipStatus(
                              customer.membership_status || ""
                            )}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Registration
                        </dt>
                        <dd className="mt-1">
                          <Badge
                            className={
                              customer.is_registered
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }
                          >
                            {customer.is_registered ? "Completed" : "Not Completed"}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Membership Type
                        </dt>
                        <dd className="mt-1">
                          <Badge
                            className={getMembershipTypeColor(
                              customer.membership_type || ""
                            )}
                          >
                            {formatMembershipType(
                              customer.membership_type || ""
                            )}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Account Status
                        </dt>
                        <dd className="mt-1">
                          <Badge
                            className={
                              customer.blocked
                                ? "bg-red-100 text-red-800"
                                : "bg-green-100 text-green-800"
                            }
                          >
                            {customer.blocked ? "Blocked" : "Active"}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Default Pickup Location
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.default_pickup_location?.name || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Membership Start Date
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {formatDateLong(customer.membership_start_date)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Membership End Date
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {formatDateLong(customer.membership_end_date)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">
                          Created At
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {formatDateLong(customer.created_at)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </section>
                {/* Personal Information Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-lg p-3 mr-4">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Personal Information
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          Basic customer details and contact information
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Gender
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {customer.gender || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Country
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {customer.nationality || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Preferred Language
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {customer.preferred_language || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Referral Code
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-900">
                          {customer.referral_code || "N/A"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Postal Code
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {customer.postal_code || "N/A"}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-sm font-medium text-gray-500 flex items-center">
                          Address
                        </dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {customer.address ? (
                            <div>
                              <p className="font-bold">{customer.address}</p>
                              {(customer.city ||
                                customer.state ) && (
                                <p className="text-gray-600">
                                  {customer.city && `${customer.city}`}
                                  {customer.city && customer.state && ", "}
                                  {customer.state && `${customer.state}`}
                                </p>
                              )}
                            </div>
                          ) : (
                            "N/A"
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </section>

                {/* Membership History Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-cyan-50 to-blue-50 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-cyan-100 rounded-lg p-3 mr-4">
                        <CreditCard className="h-6 w-6 text-cyan-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Membership History
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          View customer membership payments and renewals
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-cyan-600/50 hover:text-cyan-600 hover:bg-cyan-100/50 transition-colors"
                      onClick={() => refetchMembership()}
                      disabled={isFetchingMembership}
                    >
                      <RefreshCw className={`h-5 w-5 ${isFetchingMembership ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>

                  <div className="px-6 py-6">
                    <div className="space-y-4">
                      <MembershipPaymentTable
                        columns={MembershipPaymentColumns.filter(
                          (col) =>
                            (col as any).accessorKey !== "profiles.full_name"
                        )}
                        data={membershipData?.data || []}
                        isLoading={membershipLoading}
                      />
                      {membershipData && (
                        <ReferralPagination
                          totalCount={membershipData.totalCount}
                          pageSize={PAGE_SIZE}
                        />
                      )}
                    </div>
                  </div>
                </section>

                {/* Referrals Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-green-50 to-emerald-50 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-green-100 rounded-lg p-3 mr-4">
                        <Users className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Referral Activity
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          Track customer referrals and rewards
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-green-600/50 hover:text-green-600 hover:bg-green-100/50 transition-colors"
                      onClick={() => refetchReferrals()}
                      disabled={isFetchingReferrals}
                    >
                      <RefreshCw className={`h-5 w-5 ${isFetchingReferrals ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>

                  <div className="px-6 py-6">
                    {/* Referral Table */}
                    <div className="space-y-4">
                      <ReferralTable
                        columns={ReferralColumns}
                        data={referralsData?.data || []}
                        isLoading={referralsLoading}
                      />
                      {referralsData && (
                        <ReferralPagination
                          totalCount={referralsData.totalCount}
                          pageSize={PAGE_SIZE}
                        />
                      )}
                    </div>
                  </div>
                </section>

                {/* Orders Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-amber-50 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-orange-100 rounded-lg p-3 mr-4">
                        <ShoppingCart className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Order History
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          View customer order history and transactions
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-orange-600/50 hover:text-orange-600 hover:bg-orange-100/50 transition-colors"
                      onClick={() => refetchOrders()}
                      disabled={isFetchingOrders}
                    >
                      <RefreshCw className={`h-5 w-5 ${isFetchingOrders ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>

                  <div className="px-6 py-6">
                    {/* Order Stats Cards */}
                    {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="border-orange-200 bg-orange-50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-orange-600">Total Orders</p>
                            <p className="text-2xl font-bold text-orange-800">
                              {ordersData?.totalCount || 0}
                            </p>
                          </div>
                          <ShoppingCart className="h-8 w-8 text-orange-400" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-green-200 bg-green-50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-600">Completed</p>
                            <p className="text-2xl font-bold text-green-800">
                              {ordersData?.data?.filter(o => o.status === 'completed').length || 0}
                            </p>
                          </div>
                          <Award className="h-8 w-8 text-green-400" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="border-blue-200 bg-blue-50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-600">Total Spent</p>
                            <p className="text-2xl font-bold text-blue-800">
                              ${ordersData?.data?.reduce((sum, o) => sum + (o.total_amount || 0), 0).toFixed(2) || '0.00'}
                            </p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-blue-400" />
                        </div>
                      </CardContent>
                    </Card>
                  </div> */}

                    {/* Order Table */}
                    <div className="space-y-4">
                      <OrderTable
                        columns={OrderColumns}
                        data={ordersData?.data || []}
                        isLoading={ordersLoading}
                      />
                      {ordersData && (
                        <ReferralPagination
                          totalCount={ordersData.totalCount}
                          pageSize={PAGE_SIZE}
                        />
                      )}
                    </div>
                  </div>
                </section>

                {/* Point Transactions Section */}
                <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-purple-100 rounded-lg p-3 mr-4">
                        <Coins className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          Point Transactions
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                          View customer point balance and transaction history
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-purple-600/50 hover:text-purple-600 hover:bg-purple-100/50 transition-colors"
                      onClick={() => refetchPointTransactions()}
                      disabled={isFetchingPointTransactions}
                    >
                      <RefreshCw className={`h-5 w-5 ${isFetchingPointTransactions ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>

                  <div className="px-6 py-6">
                    {/* Point Stats Cards */}
                    {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <Card className="border-purple-200 bg-purple-50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-purple-600">Current Balance</p>
                              <p className="text-2xl font-bold text-purple-800">
                                {pointTransactionsData?.data?.reduce((balance, t) => balance + (t.amount || 0), 0) || 0}
                              </p>
                            </div>
                            <Coins className="h-8 w-8 text-purple-400" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="border-green-200 bg-green-50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-green-600">Points Earned</p>
                              <p className="text-2xl font-bold text-green-800">
                                {pointTransactionsData?.data?.filter(t => t.amount > 0).reduce((sum, t) => sum + (t.amount || 0), 0) || 0}
                              </p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-400" />
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="border-red-200 bg-red-50">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-red-600">Points Redeemed</p>
                              <p className="text-2xl font-bold text-red-800">
                                {Math.abs(pointTransactionsData?.data?.filter(t => t.amount < 0).reduce((sum, t) => sum + (t.amount || 0), 0) || 0)}
                              </p>
                            </div>
                            <Award className="h-8 w-8 text-red-400" />
                          </div>
                        </CardContent>
                      </Card>
                    </div> */}

                    {/* Point Transaction Table */}
                    <div className="space-y-4">
                      <PointTransactionTable
                        columns={PointTransactionColumns}
                        data={pointTransactionsData?.data || []}
                        isLoading={pointTransactionsLoading}
                      />
                      {pointTransactionsData && (
                        <ReferralPagination
                          totalCount={pointTransactionsData.totalCount}
                          pageSize={PAGE_SIZE}
                        />
                      )}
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

export default CustomerDetailPage;
