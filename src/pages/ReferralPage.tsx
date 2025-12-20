import { SiteHeader } from "@/components/site-header";
import { ReferralTable } from "@/features/referral/referralTable";
import { ReferralPagination } from "@/features/referral/referralPagination";
import { ReferralTableToolbar } from "@/features/referral/referralTableToolbar";
import { ReferralColumns } from "@/features/referral/referralColumns";
import { useReferrals } from "@/features/referral/useReferrals";

const ReferralsPage = () => {
  const referrals = useReferrals();

  return (
    <>
      <SiteHeader title="Referrals" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <ReferralTableToolbar onRefetch={referrals.refetch} isLoading={referrals.isPending} />
              </div>

              <ReferralTable
                columns={ReferralColumns}
                data={referrals.data?.data ?? []}
                isLoading={referrals.isPending}
              />

              <ReferralPagination
                totalCount={referrals.data?.totalCount ?? 0}
                pageSize={10}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReferralsPage;
