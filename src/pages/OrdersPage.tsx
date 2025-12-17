import { SiteHeader } from "@/components/site-header";

const OrdersPage = () => {
  return (
       <>
          <SiteHeader title="Orders" />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <div className="px-4 lg:px-6">
                  <div className="rounded-lg border p-6">
                    <h2 className="text-xl font-semibold mb-4">Orders Management</h2>
                    <p className="text-muted-foreground">Manage customer orders here</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
  );
};

export default OrdersPage;
