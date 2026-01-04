import { SiteHeader } from "@/components/site-header";
import { ProductTable } from "@/features/product/ProductTable";
import { ProductPagination } from "@/features/product/ProductPagination";
import { PAGE_SIZE } from "../utils/constants";
import { ProductTableToolbar } from "@/features/product/ProductTableToolbar";
import { ProductColumns } from "@/features/product/ProductColumns";
import { useProducts } from "@/features/product/useProducts";
import { ProductForm } from "@/features/product/ProductForm";
import { Button } from "@/components/ui/button";

const ProductsPage = () => {
    const products = useProducts();

  return (
    <>
      <SiteHeader title="Products" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
                <div className="flex justify-between items-start">
                    <ProductTableToolbar onRefetch={products.refetch} isLoading={products.isPending} />
                    <ProductForm>
                        <Button id="add-product">Add Product</Button>
                    </ProductForm>
                </div>

                <ProductTable
                  columns={ProductColumns}
                  data={products.data?.data ?? []}
                  loading={products.isLoading}
                />

                <ProductPagination
                  totalCount={products.data?.totalCount ?? 0}
                  pageSize={PAGE_SIZE}
                />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductsPage;
