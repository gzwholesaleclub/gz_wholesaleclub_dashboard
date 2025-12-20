import { SiteHeader } from "@/components/site-header";
import { PickupLocationTable } from "@/features/pickup_location/PickupLocationTable";
import { PickupLocationPagination } from "@/features/pickup_location/PickupLocationPagination";
import { PAGE_SIZE } from "../utils/constants";
import { PickupLocationTableToolbar } from "@/features/pickup_location/PickupLocationTableToolbar";
import { PickupLocationColumns } from "@/features/pickup_location/PickupLocationColumns";
import { usePickupLocations } from "@/features/pickup_location/usePickupLocations";
import { PickupLocationForm } from "@/features/pickup_location/PickupLocationForm";
import { Button } from "@/components/ui/button";

const PickupLocationsPage = () => {
  const pickupLocations = usePickupLocations();

  return (
    <>
      <SiteHeader title="Pickup Locations" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <PickupLocationTableToolbar onRefetch={pickupLocations.refetch} isLoading={pickupLocations.isPending} />
                <PickupLocationForm>
                  <Button>Add Pickup Location</Button>
                </PickupLocationForm>
              </div>

              <PickupLocationTable
                columns={PickupLocationColumns}
                data={pickupLocations.data?.data ?? []}
                isLoading={pickupLocations.isPending}
              />

              <PickupLocationPagination
                totalCount={pickupLocations.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PickupLocationsPage;
