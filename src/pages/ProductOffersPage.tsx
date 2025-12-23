import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "../utils/constants";
import { ProductOfferForm } from "@/features/product_offers/ProductOfferForm";
import { ProductOfferPagination } from "@/features/product_offers/ProductOfferPagination";
import { ProductOfferTable } from "@/features/product_offers/ProductOfferTable";
import { ProductOfferTableToolbar } from "@/features/product_offers/ProductOfferTableToolbar";
import { ProductOfferColumns } from "@/features/product_offers/productOfferColumns";
import { useProductOffers } from "@/features/product_offers/useProductOffers";

const ProductOffersPage = () => {
  const offers = useProductOffers();

  return (
    <>
      <SiteHeader title="Product Offers" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <ProductOfferTableToolbar
                  onRefetch={offers.refetch}
                  isLoading={offers.isPending}
                />
                <ProductOfferForm>
                  <Button>Add Offer</Button>
                </ProductOfferForm>
              </div>

              <ProductOfferTable
                columns={ProductOfferColumns}
                data={offers.data?.data ?? []}
                isLoading={offers.isPending}
              />

              <ProductOfferPagination
                totalCount={offers.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductOffersPage;
