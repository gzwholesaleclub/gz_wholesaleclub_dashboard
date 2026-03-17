import { SiteHeader } from "@/components/site-header";
import { TaxTable } from "@/features/tax/TaxTable";
import { TaxPagination } from "@/features/tax/TaxPagination";
import { PAGE_SIZE } from "../utils/constants";
import { TaxTableToolbar } from "@/features/tax/TaxTableToolbar";
import { TaxColumns } from "@/features/tax/TaxColumns";
import { useAllTaxes } from "@/features/tax/useTaxes";
import { TaxForm } from "@/features/tax/TaxForm";
import { Button } from "@/components/ui/button";

const TaxesPage = () => {
  const { data, isPending, refetch } = useAllTaxes();

  return (
    <>
      <SiteHeader title="Taxes" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <TaxTableToolbar onRefetch={refetch} isLoading={isPending} />
                <TaxForm>
                  <Button>Add Tax</Button>
                </TaxForm>
              </div>

              <TaxTable
                columns={TaxColumns}
                data={data?.data ?? []}
                isLoading={isPending}
              />

              <TaxPagination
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

export default TaxesPage;
