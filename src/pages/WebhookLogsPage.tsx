import { SiteHeader } from "@/components/site-header";
import { WebhookLogTable } from "@/features/webhook_logs/WebhookLogTable";
import { WebhookLogTableToolbar } from "@/features/webhook_logs/WebhookLogTableToolbar";
import { webhookLogColumns } from "@/features/webhook_logs/webhookLogColumns";
import { useWebhookLogs } from "@/features/webhook_logs/useWebhookLogs";
import { PointTransactionPagination } from "@/features/point_transactions/PointTransactionPagination";
import { PAGE_SIZE } from "../utils/constants";

const WebhookLogsPage = () => {
  const webhookLogs = useWebhookLogs();

  return (
    <>
      <SiteHeader title="Webhook Logs" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6"> 
              <WebhookLogTableToolbar 
                onRefetch={webhookLogs.refetch} 
                isLoading={webhookLogs.isPending} 
              />

              <WebhookLogTable
                columns={webhookLogColumns}
                data={webhookLogs.data?.data ?? []}
                isLoading={webhookLogs.isPending}
              />

              <PointTransactionPagination
                totalCount={webhookLogs.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WebhookLogsPage;
