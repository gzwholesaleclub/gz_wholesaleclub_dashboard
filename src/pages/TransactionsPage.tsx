import { SiteHeader } from "@/components/site-header";
import { PointTransactionTable } from "@/features/point_transactions/PointTransactionTable";
import { PointTransactionPagination } from "@/features/point_transactions/PointTransactionPagination";
import { PAGE_SIZE } from "../utils/constants";
import { PointTransactionTableToolbar } from "@/features/point_transactions/PointTransactionTableToolbar";
import { PointTransactionColumns } from "@/features/point_transactions/pointTransactionColumns";
import { usePointTransactions } from "@/features/point_transactions/usePointTransactions";
import { PointTransactionForm } from "@/features/point_transactions/PointTransactionForm";
import { Button } from "@/components/ui/button";

const TransactionsPage = () => {
  const pointTransactions = usePointTransactions();

  return (
    <>
      <SiteHeader title="Point Transactions" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <PointTransactionTableToolbar onRefetch={pointTransactions.refetch} isLoading={pointTransactions.isPending} />
                <PointTransactionForm>
                  <Button>Add Transaction</Button>
                </PointTransactionForm>
              </div>

              <PointTransactionTable
                columns={PointTransactionColumns}
                data={pointTransactions.data?.data ?? []}
                isLoading={pointTransactions.isPending}
              />

              <PointTransactionPagination
                totalCount={pointTransactions.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionsPage;
