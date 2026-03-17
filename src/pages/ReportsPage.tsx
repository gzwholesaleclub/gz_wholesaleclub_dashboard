import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import {  CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportFilters } from "@/features/report/ReportFilters";
import { SalesReportTable } from "@/features/report/SalesReportTable";
import { ProductSalesReportTable } from "@/features/report/ProductSalesReportTable";
import { AgentSalesReportTable } from "@/features/report/AgentSalesReportTable";
import { useSalesReport, useProductSalesReport, useAgentSalesReport } from "@/features/report/useReports";
import { TrendingUp, Package, Users } from "lucide-react";
import logo from "@/assets/logo.png";

const ReportsPage = () => {
  const getDefaultStartDate = () => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  };

  const getDefaultEndDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getDefaultStartDate());
  const [endDate, setEndDate] = useState(getDefaultEndDate());
  const [interval, setInterval] = useState("day");
  const [reportType, setReportType] = useState("sales");

  // Format to ISO string for Supabase RPC (timestamptz)
  const formatISO = (dateStr: string, isEnd: boolean) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isEnd) {
      date.setHours(23, 59, 59, 999);
    } else {
      date.setHours(0, 0, 0, 0);
    }
    return date.toISOString();
  };

  const formatUSD = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const salesReport = useSalesReport(formatISO(startDate, false), formatISO(endDate, true), interval);
  const productReport = useProductSalesReport(formatISO(startDate, false), formatISO(endDate, true));
  const agentReport = useAgentSalesReport(formatISO(startDate, false), formatISO(endDate, true));

  const renderReport = () => {
    switch (reportType) {
      case "sales": {
        const totalRevenue = salesReport.data?.reduce((acc, curr) => acc + Number(curr.revenue), 0) ?? 0;
        const totalOrders = salesReport.data?.reduce((acc, curr) => acc + Number(curr.order_count), 0) ?? 0;
        
        return (
          <div className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 border-b border-gray-100 flex flex-row items-center justify-between space-y-0 py-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-100 p-2.5 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 font-display">Sales Performance</CardTitle>
                  <p className="text-sm text-gray-500 font-medium">Detailed revenue and tax breakdown</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Orders</p>
                  <p className="text-lg font-bold text-gray-900">{totalOrders}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Gross Revenue</p>
                  <p className="text-lg font-bold text-blue-600">{formatUSD(totalRevenue)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <SalesReportTable data={salesReport.data ?? []} isLoading={salesReport.isPending} />
            </CardContent>
          </div>
        );
      }
      case "products": {
        const totalQty = productReport.data?.reduce((acc, curr) => acc + Number(curr.quantity_sold), 0) ?? 0;
        const totalRev = productReport.data?.reduce((acc, curr) => acc + Number(curr.total_revenue), 0) ?? 0;

        return (
          <div className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gradient-to-r from-emerald-50/50 to-teal-50/50 border-b border-gray-100 flex flex-row items-center justify-between space-y-0 py-6">
              <div className="flex items-center gap-4">
                <div className="bg-emerald-100 p-2.5 rounded-xl">
                  <Package className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 font-display">Product Analytics</CardTitle>
                  <p className="text-sm text-gray-500 font-medium">Bestselling items and categories</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Units Sold</p>
                  <p className="text-lg font-bold text-gray-900">{totalQty}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Sales Value</p>
                  <p className="text-lg font-bold text-emerald-600">{formatUSD(totalRev)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ProductSalesReportTable data={productReport.data ?? []} isLoading={productReport.isPending} />
            </CardContent>
          </div>
        );
      }
      case "agents": {
        const totalHandled = agentReport.data?.reduce((acc, curr) => acc + Number(curr.revenue_handled), 0) ?? 0;
        const totalOrders = agentReport.data?.reduce((acc, curr) => acc + Number(curr.orders_completed), 0) ?? 0;

        return (
          <div className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gradient-to-r from-purple-50/50 to-pink-50/50 border-b border-gray-100 flex flex-row items-center justify-between space-y-0 py-6">
              <div className="flex items-center gap-4">
                <div className="bg-purple-100 p-2.5 rounded-xl">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 font-display">Agent Performance</CardTitle>
                  <p className="text-sm text-gray-500 font-medium">Location-wise staff productivity</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Ops</p>
                  <p className="text-lg font-bold text-gray-900">{totalOrders}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Handled Value</p>
                  <p className="text-lg font-bold text-purple-600">{formatUSD(totalHandled)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <AgentSalesReportTable data={agentReport.data ?? []} isLoading={agentReport.isPending} />
            </CardContent>
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <>
      <SiteHeader title="Reports" />
      <div className="flex flex-1 flex-col p-4 lg:p-6 space-y-6 bg-gray-50/30 min-h-screen">


        <ReportFilters 
          startDate={startDate} 
          setStartDate={setStartDate} 
          endDate={endDate} 
          setEndDate={setEndDate} 
          interval={interval} 
          setInterval={setInterval} 
          reportType={reportType}
          setReportType={setReportType}
        />

        <div className="w-full">
          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-100 ">
            <div className="bg-white p-2 rounded-xl border border-gray-100">
              <img src={logo} alt="Company Logo" className="h-12 w-auto" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">GZ Wholesale Club</h2>
              <p className="text-sm text-gray-500 font-medium">Analytics & Performance Reports</p>
            </div>
          </div>
        </div>

        <div className="pb-12">
          {renderReport()}
        </div>
      </div>
    </>
  );
};

export default ReportsPage;
