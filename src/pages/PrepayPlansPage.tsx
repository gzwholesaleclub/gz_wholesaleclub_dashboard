import { SiteHeader } from "@/components/site-header";
import { PrepayPlanTable } from "@/features/prepay_plans/prepayPlanTable";
import { PrepayPlanTableToolbar } from "@/features/prepay_plans/prepayPlanTableToolbar";
import { usePrepayPlans } from "@/features/prepay_plans/usePrepayPlans";
import { PrepayPlanColumns } from "@/features/prepay_plans/prepayPlanColumns";
import { useProcessWeeklyBonus } from "@/features/prepay_plans/useProcessWeeklyBonus";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import { Coins } from "lucide-react";

const PrepayPlansPage = () => {
  const prepayPlans = usePrepayPlans();
  const processWeeklyBonus = useProcessWeeklyBonus();
  const [showWeeklyPointsDialog, setShowWeeklyPointsDialog] = useState(false);

  const handleProcessWeeklyPoints = () => {
    processWeeklyBonus.mutate();
    setShowWeeklyPointsDialog(false);
  };

  return (
    <>
      <SiteHeader title="Prepay Plans" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <PrepayPlanTableToolbar onRefetch={prepayPlans.refetch} isLoading={prepayPlans.isPending} />
                <Button
                  onClick={() => setShowWeeklyPointsDialog(true)}
                  disabled={processWeeklyBonus.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Coins className="h-4 w-4 mr-2" />
                  {processWeeklyBonus.isPending ? "Processing..." : "Weekly Points"}
                </Button>
              </div>

              <PrepayPlanTable
                columns={PrepayPlanColumns}
                data={prepayPlans.data?.data ?? []}
                isLoading={prepayPlans.isPending}
              />
              
              <ConfirmDialog
                open={showWeeklyPointsDialog}
                onOpenChange={setShowWeeklyPointsDialog}
                title="Process Weekly Points"
                description="Are you sure you want to process weekly prepay bonus points? This will credit points to all eligible prepay plans based on their deposit schedule."
                confirmText="Process Points"
                cancelText="Cancel"
                onConfirm={handleProcessWeeklyPoints}
                variant="default"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PrepayPlansPage;
