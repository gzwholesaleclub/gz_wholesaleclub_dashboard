import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, Loader2 } from "lucide-react";
import { useSalesReport } from "./useReports";
import { useAllPickupLocations } from "@/features/pickup_location/usePickupLocations";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, getStartOfMonth, getToday, formatDateToISO } from "@/utils/date";
import { exportToExcel } from "@/utils/excel";

export function SalesReportTable() {
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [activePreset, setActivePreset] = useState("custom");
  const [locationId, setLocationId] = useState<string | undefined>();
  const [status, setStatus] = useState<string | undefined>();
  const [paymentMethod, setPaymentMethod] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const pageSize = 20;

  const { data: locations = [] } = useAllPickupLocations();

  const { data: reportData, isLoading, error } = useSalesReport({
    date_from: startDate,
    date_to: endDate,
    location_id: locationId,
    status: status,
    payment_method: paymentMethod,
    page,
    page_size: pageSize
  });

  const { data = [], summary = {} as any, pagination = {} as any } = reportData || {};

  const handlePresetChange = (preset: string) => {
    setActivePreset(preset);
    if (preset === "custom") return;

    const today = new Date();
    let start = new Date();
    let end = new Date();

    switch (preset) {
      case "7days":
        start.setDate(today.getDate() - 7);
        break;
      case "30days":
        start.setDate(today.getDate() - 30);
        break;
      case "this_month":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case "this_year":
        start = new Date(today.getFullYear(), 0, 1);
        break;
      default:
        break;
    }

    setStartDate(formatDateToISO(start));
    setEndDate(formatDateToISO(end));
    setPage(1);
  };

  const getStatusBadge = (status: string) => {
    if (!status) return null;
    switch (status.toLowerCase()) {
      case 'completed': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none rounded-full px-3">completed</Badge>;
      case 'pending': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none rounded-full px-3">pending</Badge>;
      case 'cancelled': return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none rounded-full px-3">cancelled</Badge>;
      case 'rejected': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none rounded-full px-3">rejected</Badge>;
      default: return <Badge variant="outline" className="rounded-full px-3">{status}</Badge>;
    }
  };

  const getPaymentBadge = (method: string) => {
    if (!method) return null;
    switch (method.toLowerCase()) {
      case 'card': return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none rounded-full px-3">Card</Badge>;
      case 'cash_at_pickup': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none rounded-full px-3">Cash</Badge>;
      case 'points': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none rounded-full px-3">Points</Badge>;
      default: return <Badge variant="outline" className="rounded-full px-3">{method}</Badge>;
    }
  };


  const handleExportPDF = async () => {
    try {
      setIsExportingPDF(true);

      const { data, error } = await supabase.rpc("get_sales_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_location_id: locationId || null,
        p_status: status || null,
        p_payment_method: paymentMethod || null,
        p_page: 1,
        p_page_size: 999999,
      });

      if (error) throw error;

      const exportData = data?.data || [];
      const exportSummary = data?.summary || {};

      if (!exportData.length) {
        alert("No data available to export.");
        return;
      }

      const doc = new jsPDF();

      // Title
      doc.setFontSize(16);
      doc.text("Sales Report", 14, 15);

      // Metadata (filters)
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 25);
      if (locationId) doc.text(`Location: ${locations.find((l: any) => l.id === locationId)?.name || 'All'}`, 14, 30);
      if (status) doc.text(`Status: ${status}`, 14, 35);

      // Totals summary
      doc.setTextColor(0);
      doc.text(`Total Orders: ${exportSummary.total_orders || 0}`, 140, 25);
      doc.text(`Total Revenue: $${(exportSummary.revenue_total || 0).toFixed(2)}`, 140, 30);

      const tableData = exportData.map((row: any) => [
        row.order_number,
        formatDate(row.created_at),
        row.customer_name,
        row.location_name,
        row.payment_method,
        `$${(row.subtotal_amount || 0).toFixed(2)}`,
        `$${(row.tax_amount || 0).toFixed(2)}`,
        `$${(row.total_amount || 0).toFixed(2)}`,
        `$${(row.amount_paid_online || 0).toFixed(2)}`,
        row.cash_balance_due > 0 ? `Received: $${row.cash_balance_due.toFixed(2)}` : row.cash_balance_due < 0 ? `Refunded: $${Math.abs(row.cash_balance_due).toFixed(2)}` : "-",
        row.total_points_redeemed || 0,
        row.status,
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Order #', 'Date', 'Customer', 'Location', 'Payment', 'Subtotal', 'Tax', 'Total', 'Online Paid', 'Balance', 'Points', 'Status']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [63, 63, 70] },
      });

      doc.save(`Sales_Report_${startDate}_to_${endDate}.pdf`);
    } catch (err: any) {
      console.error("Export error:", err);
      alert(`Error exporting PDF: ${err.message}`);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setIsExportingExcel(true);

      const { data, error } = await supabase.rpc("get_sales_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_location_id: locationId || null,
        p_status: status || null,
        p_payment_method: paymentMethod || null,
        p_page: 1,
        p_page_size: 999999,
      });

      if (error) throw error;

      const exportData = data?.data || [];

      if (!exportData.length) {
        alert("No data available to export.");
        return;
      }

      const excelData = exportData.map((row: any) => ({
        "Order #": row.order_number,
        "Date": formatDate(row.created_at),
        "Customer": row.customer_name,
        "Location": row.location_name,
        "Payment": row.payment_method,
        "Subtotal": row.subtotal_amount,
        "Tax": row.tax_amount,
        "Total": row.total_amount,
        "Online Paid": row.amount_paid_online,
        "Balance": row.cash_balance_due > 0 ? `Received: ${row.cash_balance_due}` : row.cash_balance_due < 0 ? `Refunded: ${Math.abs(row.cash_balance_due)}` : "-",
        "Points Redeemed": row.total_points_redeemed || 0,
        "Status": row.status,
      }));

      exportToExcel(excelData, `Sales_Report_${startDate}_to_${endDate}`, "Sales");
    } catch (err: any) {
      console.error("Export error:", err);
      alert(`Error exporting Excel: ${err.message}`);
    } finally {
      setIsExportingExcel(false);
    }
  };


  const metrics = [
    { label: "Total orders", value: summary.total_orders || 0 },
    { label: "Revenue (completed)", value: formatUSD(summary.revenue_total || 0) },
    { label: "Total tax", value: formatUSD(summary.tax_total || 0) },
    { label: "Points Redeemed", value: (summary.points_redeemed_total || 0).toLocaleString() },
  ];

  return (
    <div className="space-y-8">
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <Card key={i} className="border-gray-100 shadow-sm rounded-2xl bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{m.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{m.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sales Report Filters */}
      <div className="flex flex-wrap items-end gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">From</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); setActivePreset("custom"); }} className="w-[160px] h-10 pl-9 rounded-xl border-gray-200" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">To</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); setActivePreset("custom"); }} className="w-[160px] h-10 pl-9 rounded-xl border-gray-200" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Location</span>
          <Select value={locationId || "all"} onValueChange={(v) => { setLocationId(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All locations" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1 text-emerald-600">Status</span>
          <Select value={status || "all"} onValueChange={(v) => { setStatus(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-xl border-emerald-100 bg-emerald-50/10">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Payment</span>
          <Select value={paymentMethod || "all"} onValueChange={(v) => { setPaymentMethod(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All payments" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="card">Card</SelectItem>
              <SelectItem value="cash_at_pickup">Cash</SelectItem>
              <SelectItem value="points">Points</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 ml-auto">
          <Button
            variant="outline"
            className="h-10 rounded-xl border-gray-200 hover:bg-gray-50 gap-2 px-6 font-bold text-gray-700"
            onClick={handleExportPDF}
            disabled={isExportingPDF}
          >
            {isExportingPDF ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isExportingPDF ? "Exporting..." : "Export PDF"}
          </Button>

          <Button
            variant="outline"
            className="h-10 rounded-xl border-gray-200 hover:bg-gray-50 gap-2 px-6 font-bold text-gray-700"
            onClick={handleExportExcel}
            disabled={isExportingExcel}
          >
            {isExportingExcel ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isExportingExcel ? "Exporting..." : "Export Excel"}
          </Button>
        </div>
      </div>

      {/* Inline Date Presets */}
      <div className="flex items-center gap-3 px-2 py-1">
        {[
          { id: "7days", label: "7 Days" },
          { id: "30days", label: "30 Days" },
          { id: "this_month", label: "This Month" },
          { id: "this_year", label: "This Year" }
        ].map((preset, idx) => (
          <div key={preset.id} className="flex items-center gap-3">
            <button
              onClick={() => handlePresetChange(preset.id)}
              className={`text-[12px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-colors ${activePreset === preset.id
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                }`}
            >
              {preset.label}
            </button>
            {idx < 3 && <span className="text-gray-300 font-bold">·</span>}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead className="font-bold text-gray-900 px-4 py-3">Order #</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Date</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Customer</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Location</TableHead>
                {/* <TableHead className="font-bold text-gray-900 px-4 text-emerald-600">Processed By</TableHead> */}
                <TableHead className="font-bold text-gray-900 px-4">Payment</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Subtotal</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Tax</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Total</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Online Paid</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Balance</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Points</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-10 text-gray-500">
                    Loading sales report...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-10 text-rose-500 font-bold bg-rose-50">
                    Error loading report: {(error as Error).message}
                  </TableCell>
                </TableRow>
              ) : !data?.length ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-10 text-gray-500 bg-gray-50/50">
                    No sales data found for this period.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-900 px-4 py-3">{row.order_number}</TableCell>
                    <TableCell className="text-gray-600 px-4">{formatDate(row.created_at)}</TableCell>
                    <TableCell className="text-gray-700 px-4">{row.customer_name}</TableCell>
                    <TableCell className="text-gray-600 px-4">{row.location_name}</TableCell>
                    {/* <TableCell className="px-4">
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    {row.processed_by_agent || "Automated"}
                  </span>
                </TableCell> */}
                    <TableCell className="px-4">{getPaymentBadge(row.payment_method)}</TableCell>
                    <TableCell className="text-right text-gray-600 px-4">{formatUSD(row.subtotal_amount)}</TableCell>
                    <TableCell className="text-right text-gray-600 px-4">{formatUSD(row.tax_amount)}</TableCell>
                    <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(row.total_amount)}</TableCell>
                    <TableCell className="text-right text-indigo-600 font-medium px-4">{formatUSD(row.amount_paid_online)}</TableCell>
                    <TableCell className="px-4">
                       {row.cash_balance_due > 0 ? (
                         <div className="flex flex-col">
                           <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Received</span>
                           <span className="text-sm font-bold text-blue-600">{formatUSD(row.cash_balance_due)}</span>
                         </div>
                       ) : row.cash_balance_due < 0 ? (
                         <div className="flex flex-col">
                           <span className="text-[10px] uppercase font-bold text-gray-400 leading-none">Refunded</span>
                           <span className="text-sm font-bold text-rose-600">{formatUSD(Math.abs(row.cash_balance_due))}</span>
                         </div>
                       ) : (
                         <span className="text-gray-300 text-sm">-</span>
                       )}
                     </TableCell>
                    <TableCell className="text-right text-gray-600 px-4">
                      {row.total_points_redeemed > 0 ? (
                        <span className="text-indigo-600 font-medium">{row.total_points_redeemed.toLocaleString()}</span>
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </TableCell>
                    <TableCell className="px-4">{getStatusBadge(row.status)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter className="bg-gray-50/50 border-t border-gray-100">
              {data.length > 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="font-bold text-gray-900 px-4 py-4">Page Totals ({data.length} orders)</TableCell>

                </TableRow>
              )}
            </TableFooter>
          </Table>
        </div>

        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between px-2">
            <p className="text-sm text-gray-500">
              Showing Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_records} records)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="rounded-lg"
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.total_pages}
                className="rounded-lg"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
