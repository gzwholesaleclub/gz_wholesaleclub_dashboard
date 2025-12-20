import { SiteHeader } from "@/components/site-header";
import { OrderTable } from "@/features/order/OrderTable";
import { OrderPagination } from "@/features/order/OrderPagination";
import { PAGE_SIZE } from "../utils/constants";
import { OrderTableToolbar } from "@/features/order/OrderTableToolbar";
import { OrderColumns } from "@/features/order/OrderColumns";
import { useOrders } from "@/features/order/useOrders";
import { OrderForm } from "@/features/order/OrderForm";
import { Button } from "@/components/ui/button";

const OrdersPage = () => {
  const orders = useOrders();

  return (
    <>
      <SiteHeader title="Orders" />
      <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <div className="px-4 lg:px-6">
                  <div className="flex justify-between items-start">
                    <OrderTableToolbar onRefetch={orders.refetch} isLoading={orders.isPending} />
                    <OrderForm>
                      <Button>Add Order</Button>
                    </OrderForm>
                  </div>

                  <OrderTable
                    columns={OrderColumns}
                    data={orders.data?.data ?? []}
                    isLoading={orders.isPending}
                  />

                  <OrderPagination
                    totalCount={orders.data?.totalCount ?? 0}
                    pageSize={PAGE_SIZE}
                  />
                </div>
              </div>
            </div>
          </div>
        </>
  );
};

export default OrdersPage;
