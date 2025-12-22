import { SiteHeader } from "@/components/site-header";
import { PrepayPlanTable } from "@/features/prepay_plans/prepayPlanTable";
import { PrepayPlanTableToolbar } from "@/features/prepay_plans/prepayPlanTableToolbar";
import { usePrepayPlans } from "@/features/prepay_plans/usePrepayPlans";
import { PrepayPlanColumns } from "@/features/prepay_plans/prepayPlanColumns";

const PrepayPlansPage = () => {
  const prepayPlans = usePrepayPlans();

  return (
    <>
      <SiteHeader title="Prepay Plans" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <PrepayPlanTableToolbar onRefetch={prepayPlans.refetch} isLoading={prepayPlans.isPending} />
              </div>

              <PrepayPlanTable
                columns={PrepayPlanColumns}
                data={prepayPlans.data?.data ?? []}
                isLoading={prepayPlans.isPending}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrepayPlansPage;
