import { SiteHeader } from "@/components/site-header";
import { BrandTable } from "@/features/brand/BrandTable";
import { BrandPagination } from "@/features/brand/BrandPagination";
import { PAGE_SIZE } from "../utils/constants";
import { BrandTableToolbar } from "@/features/brand/BrandTableToolbar";
import { BrandColumns } from "@/features/brand/brandColumns";
import { useBrands } from "@/features/brand/useBrands";
import { BrandForm } from "@/features/brand/BrandForm";
import { Button } from "@/components/ui/button";

const BrandsPage = () => {
  const brands = useBrands();

  return (
    <>
      <SiteHeader title="Brands" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <BrandTableToolbar onRefetch={brands.refetch} isLoading={brands.isPending} />
                <BrandForm>
                  <Button>Add Brand</Button>
                </BrandForm>
              </div>

              <BrandTable
                columns={BrandColumns}
                data={brands.data?.data ?? []}
                isLoading={brands.isPending}
              />

              <BrandPagination
                totalCount={brands.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BrandsPage;
