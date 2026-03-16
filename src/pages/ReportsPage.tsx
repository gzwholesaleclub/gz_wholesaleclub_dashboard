import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportFilters } from "@/features/report/ReportFilters";
import { SalesReportTable } from "@/features/report/SalesReportTable";
import { ProductSalesReportTable } from "@/features/report/ProductSalesReportTable";
import { AgentSalesReportTable } from "@/features/report/AgentSalesReportTable";
import { useSalesReport, useProductSalesReport, useAgentSalesReport } from "@/features/report/useReports";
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

  const salesReport = useSalesReport(formatISO(startDate, false), formatISO(endDate, true), interval);
  const productReport = useProductSalesReport(formatISO(startDate, false), formatISO(endDate, true));
  const agentReport = useAgentSalesReport(formatISO(startDate, false), formatISO(endDate, true));

  const renderReport = () => {
    switch (reportType) {
      case "sales":
        return (
          <Card className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/30 border-b border-gray-100">
              <CardTitle className="text-lg font-bold text-gray-900">Total Sales Report</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <SalesReportTable data={salesReport.data ?? []} isLoading={salesReport.isPending} />
            </CardContent>
          </Card>
        );
      case "products":
        return (
          <Card className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/30 border-b border-gray-100">
              <CardTitle className="text-lg font-bold text-gray-900">Product Wise Orders Report</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ProductSalesReportTable data={productReport.data ?? []} isLoading={productReport.isPending} />
            </CardContent>
          </Card>
        );
      case "agents":
        return (
          <Card className="border-none shadow-xl shadow-gray-200/50 rounded-2xl overflow-hidden bg-white">
            <CardHeader className="bg-gray-50/30 border-b border-gray-100">
              <CardTitle className="text-lg font-bold text-gray-900">Agent Wise Performance Report</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <AgentSalesReportTable data={agentReport.data ?? []} isLoading={agentReport.isPending} />
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <SiteHeader title="Reports" />
      <div className="flex flex-1 flex-col p-4 lg:p-6 space-y-6 bg-gray-50/30 min-h-screen">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <img src={logo} alt="Company Logo" className="h-12 w-auto" />
            <div className="flex flex-col">
              <h2 className="text-xl font-bold text-gray-900">GZ Wholesale Club</h2>
              <p className="text-sm text-gray-500 font-medium">Analytics & Performance Reports</p>
            </div>
          </div>
        </div>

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

        <div className="pb-12">
          {renderReport()}
        </div>
      </div>
    </>
  );
};

export default ReportsPage;
