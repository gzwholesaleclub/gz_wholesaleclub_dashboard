import { SiteHeader } from "@/components/site-header";
import { BannerTable } from "@/features/banner/BannerTable";
import { BannerPagination } from "@/features/banner/BannerPagination";
import { PAGE_SIZE } from "../utils/constants";
import { BannerTableToolbar } from "@/features/banner/BannerTableToolbar";
import { BannerColumns } from "@/features/banner/bannerColumns";
import { useBanners } from "@/features/banner/useBanners";
import { BannerForm } from "@/features/banner/BannerForm";
import { Button } from "@/components/ui/button";

const BannersPage = () => {
  const banners = useBanners();

  return (
    <>
      <SiteHeader title="Banners" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <BannerTableToolbar
                  onRefetch={banners.refetch}
                  isLoading={banners.isPending}
                />
                <BannerForm>
                  <Button>Add Banner</Button>
                </BannerForm>
              </div>

              <BannerTable
                columns={BannerColumns}
                data={banners.data?.data ?? []}
                isLoading={banners.isPending}
              />

              <BannerPagination
                totalCount={banners.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BannersPage;
