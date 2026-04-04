import { SiteHeader } from "@/components/site-header";
import { StripePaymentTable } from "@/features/stripe_payments/StripePaymentTable";
import { StripePaymentTableToolbar } from "@/features/stripe_payments/StripePaymentTableToolbar";
import { stripePaymentColumns } from "@/features/stripe_payments/stripePaymentColumns";
import { useStripePayments } from "@/features/stripe_payments/useStripePayments";
import { PointTransactionPagination } from "@/features/point_transactions/PointTransactionPagination";
import { PAGE_SIZE } from "../utils/constants";

const StripePaymentsPages = () => {
  const stripePayments = useStripePayments();

  return (
    <>
      <SiteHeader title="Stripe Transactions" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6"> 
              <StripePaymentTableToolbar 
                onRefetch={stripePayments.refetch} 
                isLoading={stripePayments.isPending} 
              />

              <StripePaymentTable
                columns={stripePaymentColumns}
                data={stripePayments.data?.data ?? []}
                isLoading={stripePayments.isPending}
              />

              <PointTransactionPagination
                totalCount={stripePayments.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default StripePaymentsPages;
