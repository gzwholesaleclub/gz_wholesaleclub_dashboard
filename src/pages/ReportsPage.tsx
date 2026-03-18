import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SalesReportTable } from "@/features/report/SalesReportTable";
import { ProductSalesReportTable } from "@/features/report/ProductSalesReportTable";
import { AgentSalesReportTable } from "@/features/report/AgentSalesReportTable";
import { PointsLedgerTable } from "@/features/report/PointsLedgerTable";
import { TrendingUp, Package, Users, Coins } from "lucide-react";
import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";
const ReportsPage = () => {
  const [reportType, setReportType] = useState("sales");

  const tabs = [
    { id: "sales", label: "Sales report", icon: TrendingUp },
    { id: "agents", label: "Agent-wise report", icon: Users },
    { id: "products", label: "Product-wise report", icon: Package },
    // { id: "membership", label: "Membership report", icon: GraduationCap },
    { id: "points", label: "Points ledger", icon: Coins },
  ];

  const renderReportContent = () => {
    switch (reportType) {
      case "sales": return <SalesReportTable />;
      case "agents": return <AgentSalesReportTable />;
      case "products": return <ProductSalesReportTable />;
      // case "membership": return <MembershipReportTable />;
      case "points": return <PointsLedgerTable />;
      default: return null;
    }
  };

  return (
    <>
      <SiteHeader title="Reports" />
      <div className="flex flex-1 flex-col p-4 lg:p-8 space-y-8 bg-[#FAFAFB] min-h-screen">
        
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
              <img src={logo} alt="Company Logo" className="h-10 w-auto" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Analytics Dashboard</h1>
              <p className="text-gray-500 font-medium text-sm">Real-time performance metrics</p>
            </div>
          </div>

          <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = reportType === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setReportType(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap",
                    isActive 
                      ? "bg-gray-900 text-white shadow-lg shadow-gray-200" 
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  )}
                >
                  <TabIcon className={cn("h-4 w-4", !isActive && "text-gray-400")} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>


        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {renderReportContent()}
        </div>
      </div>
    </>
  );
};

export default ReportsPage;
