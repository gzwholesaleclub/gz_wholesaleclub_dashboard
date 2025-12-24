import { Link, useParams } from "react-router";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CreditCard } from "lucide-react";
import { formatDateLong } from "@/utils/date";
import { formatUSD } from "@/utils/currency";
import { PAGE_SIZE } from "@/utils/constants";

import { usePrepayPlan } from "@/features/prepay_plans/usePrepayPlan";
import { usePrepayPayments } from "@/features/prepay_payments/usePrepayPayments";
import { PrepayPaymentTable } from "@/features/prepay_payments/prepayPaymentTable";
import { PrepayPaymentColumns } from "@/features/prepay_payments/prepayPaymentColumns";
import { PrepayPaymentTableToolbar } from "@/features/prepay_payments/prepayPaymentTableToolbar";
import { ReferralPagination } from "@/features/referral/referralPagination";

const PrepayPlanDetailPage = () => {
  const { id } = useParams<{ id: string }>();

  const plan = usePrepayPlan(id);
  const payments = usePrepayPayments(id);

  if (plan.isLoading) {
    return (
      <>
        <SiteHeader title="Prepay Plan Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6 space-y-6">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-48 w-full" />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!plan.data) {
    return (
      <>
        <SiteHeader title="Prepay Plan Details" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <div className="px-4 lg:px-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Plan not found</h3>
                  <p className="text-gray-500 mb-4">The plan you\'re looking for doesn\'t exist.</p>
                  <Button asChild>
                    <Link to="/dashboard/prepay-plans">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Prepay Plans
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

  const p = plan.data;

  return (
    <>
      <SiteHeader title="Prepay Plan Details" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6 space-y-6">
              <div className="flex justify-between items-start">
                <Button variant="outline" asChild>
                  <Link to="/dashboard/prepay-plans">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Prepay Plans
                  </Link>
                </Button>
              </div>

              <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-amber-50 to-yellow-50">
                  <div className="flex items-center">
                    <div className="bg-amber-100 rounded-lg p-3 mr-4">
                      <CreditCard className="h-6 w-6 text-amber-700" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Plan Summary</h2>
                      <p className="mt-1 text-sm text-gray-600">
                        Customer: {p.profiles?.full_name ?? "-"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-5">
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Plan Type</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">{p.plan_type ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Status</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">{p.status ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Weekly Deposit</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">
                        {p.weekly_deposit_amount ? formatUSD(p.weekly_deposit_amount) : "-"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Next Deposit Date</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">
                        {p.next_deposit_date ? formatDateLong(p.next_deposit_date) : "-"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Start Date</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">
                        {p.start_date ? formatDateLong(p.start_date) : "-"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Created At</dt>
                      <dd className="mt-1 text-sm font-semibold text-gray-900">
                        {p.created_at ? formatDateLong(p.created_at) : "-"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </section>

              <section className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">Prepay Payments</h2>
                      <p className="mt-1 text-sm text-gray-600">All deposits for this plan</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-6">
                  <div className="flex justify-between items-start">
                    <PrepayPaymentTableToolbar
                      onRefetch={payments.refetch}
                      isLoading={payments.isPending}
                    />
                  </div>

                  <PrepayPaymentTable
                    columns={PrepayPaymentColumns}
                    data={payments.data?.data ?? []}
                    isLoading={payments.isPending}
                  />

                  <ReferralPagination
                    totalCount={payments.data?.totalCount ?? 0}
                    pageSize={PAGE_SIZE}
                  />
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrepayPlanDetailPage;
