import { SiteHeader } from "@/components/site-header";
import { MembershipPaymentTable } from "@/features/membership_payments/membershipPaymentTable";
import { MembershipPaymentTableToolbar } from "@/features/membership_payments/membershipPaymentTableToolbar";
import { MembershipPaymentColumns } from "@/features/membership_payments/membershipPaymentColumns";
import { useMembershipPayments } from "@/features/membership_payments/useMembershipPayments";

const MembershipPaymentsPage = () => {
  const membershipPayments = useMembershipPayments();

  return (
    <>
      <SiteHeader title="Membership Payments" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <MembershipPaymentTableToolbar onRefetch={membershipPayments.refetch} isLoading={membershipPayments.isPending} />
              </div>

              <MembershipPaymentTable
                columns={MembershipPaymentColumns}
                data={membershipPayments.data?.data ?? []}
                isLoading={membershipPayments.isPending}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MembershipPaymentsPage;
