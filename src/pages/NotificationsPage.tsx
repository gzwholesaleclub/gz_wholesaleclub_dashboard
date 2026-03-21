import { SiteHeader } from "@/components/site-header";
import { NotificationTable } from "@/features/notifications/NotificationTable";
import { NotificationPagination } from "@/features/notifications/NotificationPagination";
import { PAGE_SIZE } from "../utils/constants";
import { NotificationTableToolbar } from "@/features/notifications/NotificationTableToolbar";
import { NotificationColumns } from "@/features/notifications/notificationColumns";
import { useNotifications } from "@/features/notifications/useNotifications";
import { NotificationForm } from "@/features/notifications/NotificationForm";
import { Button } from "@/components/ui/button";

const NotificationsPage = () => {
  const notifications = useNotifications();

  return (
    <>
      <SiteHeader title="Notifications" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <NotificationTableToolbar onRefetch={notifications.refetch} isLoading={notifications.isPending} />
                <NotificationForm>
                  <Button>Create Notification</Button>
                </NotificationForm>
              </div>

              <NotificationTable
                columns={NotificationColumns}
                data={notifications.data?.data ?? []}
                isLoading={notifications.isPending}
              />

              <NotificationPagination
                totalCount={notifications.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationsPage;
