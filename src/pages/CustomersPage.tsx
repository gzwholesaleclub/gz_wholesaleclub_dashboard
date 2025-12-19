import { SiteHeader } from "@/components/site-header";
import { useCustomers } from "@/features/customer/useCustomers";
import { CustomerTable } from "@/features/customer/CustomerTable";
import { CustomerColumns } from "@/features/customer/CustomerColumns";
import { CustomerPagination } from "@/features/customer/CustomerPagination";
import { CustomerTableToolbar } from "@/features/customer/CustomerTableToolbar";
import { PAGE_SIZE } from "@/utils/constants";

const CustomersPage = () => {
  const customers = useCustomers();

  return (
    <>
      <SiteHeader title="Customers" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <CustomerTableToolbar onRefetch={customers.refetch} isLoading={customers.isPending} />
              </div>

              <CustomerTable
                columns={CustomerColumns}
                data={customers.data?.data ?? []}
                isLoading={customers.isPending}
              />

              <CustomerPagination
                totalCount={customers.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomersPage;
