import { SiteHeader } from "@/components/site-header";
import { useCustomers } from "@/features/customer/useCustomers";
import { CustomerTable } from "@/features/customer/CustomerTable";
import { CustomerColumns } from "@/features/customer/CustomerColumns";
import { CustomerPagination } from "@/features/customer/CustomerPagination";
import { CustomerTableToolbar } from "@/features/customer/CustomerTableToolbar";
import { CustomerForm } from "@/features/customer/CustomerForm";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "@/utils/constants";

const CustomersPage = () => {
  const { data, isLoading } = useCustomers();

  if (isLoading) return <div>Loading...</div>;
  
  return (
    <>
      <SiteHeader title="Customers" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-center mb-4">
                <CustomerTableToolbar />
                <CustomerForm>
                  <Button>Add Customer</Button>
                </CustomerForm>
              </div>

              <CustomerTable
                columns={CustomerColumns}
                data={data?.data ?? []}
              />

              <CustomerPagination
                totalCount={data?.totalCount ?? 0}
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
