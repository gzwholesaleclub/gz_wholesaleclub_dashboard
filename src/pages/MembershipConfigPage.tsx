import { SiteHeader } from "@/components/site-header";
import { MembershipCouponForm } from "@/features/membership_coupon/MembershipCouponForm";
import { MembershipAmountForm } from "@/features/membership_config/MembershipAmountForm";
import { ReferralBonusForm } from "@/features/referral_config/ReferralBonusForm";

export default function MembershipConfigPage() {
  return (
    <>
      <SiteHeader title="Membership Config" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="grid gap-6 md:grid-cols-2">
                <MembershipAmountForm />
                <ReferralBonusForm />
                <MembershipCouponForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
