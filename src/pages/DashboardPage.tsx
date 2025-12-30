import { SectionCards } from "@/components/section-cards";
import { RecentCustomers } from "@/components/recent-customers";
import { RecentOrders } from "@/components/recent-orders";
import { StatsOverview } from "@/components/stats-overview";
import { PointsSoldByBrandLocation } from "@/components/points-sold-by-brand-location";
import { SiteHeader } from "@/components/site-header";
import { useDashboardInsights } from "@/features/dashboard/useDashboardInsights";
import PointsByLocationChart from "@/components/PointsByLocationChart";

const DashboardPage = () => {
  const { data: dashboardData, isLoading } = useDashboardInsights();

  return (
    <>
      <SiteHeader title="Home" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-6 py-6">
            <div className="px-4 lg:px-6">
              <SectionCards data={dashboardData} loading={isLoading} />
            </div>

            <div className="px-4 lg:px-6">
              <StatsOverview data={dashboardData} loading={isLoading} />
            </div>
            <div className="grid grid-cols-1 gap-6 px-4 lg:px-6 lg:grid-cols-2">
              <RecentCustomers data={dashboardData} loading={isLoading} />
              <RecentOrders data={dashboardData} loading={isLoading} />
            </div>
            <div className="grid grid-cols-1 gap-6 px-4 lg:px-6 lg:grid-cols-2">
              <PointsByLocationChart />
              <PointsSoldByBrandLocation />
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
