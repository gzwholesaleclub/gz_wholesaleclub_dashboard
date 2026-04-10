import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, Loader2 } from "lucide-react";
import { usePointsLedger } from "./useReports";
import { useAllPickupLocations } from "@/features/pickup_location/usePickupLocations";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getStartOfMonth, getToday, formatDate as formatDateUtil, formatDateToISO } from "@/utils/date";
import { exportToExcel } from "@/utils/excel";

export function PointsLedgerTable() {
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [activePreset, setActivePreset] = useState("custom");
  const [locationId, setLocationId] = useState<string | undefined>();
  const [transactionType, setTransactionType] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const pageSize = 20;

  const { data: locations = [] } = useAllPickupLocations();

  const { data: reportData, isLoading } = usePointsLedger({
    date_from: startDate,
    date_to: endDate,
    location_id: locationId,
    transaction_type: transactionType,
    page,
    page_size: pageSize
  });

  const { data = [], summary = {} as any, pagination = {} as any } = reportData || {};

  const getTypeBadge = (type: string) => {
    if (!type) return null;
    switch (type.toLowerCase()) {
      case 'purchase_earned': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none rounded-md px-2 text-[10px] font-bold uppercase">Earned</Badge>;
      case 'redeemed_at_purchase': return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none rounded-md px-2 text-[10px] font-bold uppercase">Redeemed</Badge>;
      case 'bonus': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none rounded-md px-2 text-[10px] font-bold uppercase">Bonus</Badge>;
      case 'refund': return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none rounded-md px-2 text-[10px] font-bold uppercase">Refund</Badge>;
      default: return <Badge variant="outline" className="rounded-md px-2 text-[10px] font-bold uppercase">{type}</Badge>;
    }
  };

  const totals = data.reduce((acc, curr) => acc + curr.point, 0);

  const metrics = [
    { label: "Total transactions", value: (summary.total_transactions || 0).toLocaleString() },
    { label: "Points issued", value: (summary.issued_total || 0).toLocaleString() },
    { label: "Points redeemed", value: (summary.redeemed_total || 0).toLocaleString() },
    { label: "Net points", value: ((summary.issued_total || 0) + (summary.redeemed_total || 0)).toLocaleString() },
  ];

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

  const handleExportPDF = async () => {
    try {
      setIsExportingPDF(true);

      const { data, error } = await supabase.rpc("get_points_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_location_id: locationId === "all" ? null : locationId || null,
        p_transaction_type: transactionType === "all" ? null : transactionType || null,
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
      doc.text("Points Ledger Report", 14, 15);

      // Metadata (filters)
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 25);
      if (locationId && locationId !== "all") doc.text(`Location: ${locations.find((l: any) => l.id === locationId)?.name || 'All'}`, 14, 30);
      if (transactionType && transactionType !== "all") doc.text(`Type: ${transactionType}`, 14, 35);

      // Totals summary
      doc.setTextColor(0);
      doc.text(`Total Transactions: ${exportSummary.total_transactions || 0}`, 140, 25);
      doc.text(`Points Issued: ${exportSummary.issued_total || 0}`, 140, 30);
      doc.text(`Points Redeemed: ${exportSummary.redeemed_total || 0}`, 140, 35);
      doc.text(`Net Points: ${(exportSummary.issued_total || 0) + (exportSummary.redeemed_total || 0)}`, 140, 40);

      const tableData = exportData.map((row: any) => [
        row.membership_id,
        row.customer_name,
        row.transaction_type,
        row.point > 0 ? `+${row.point}` : row.point,
        row.related_order_number || "-",
        row.description,
        formatDateUtil(row.created_at)
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Member ID', 'Customer', 'Type', 'Points', 'Order', 'Description', 'Date']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [63, 63, 70] },
      });

      doc.save(`Points_Ledger_${startDate}_to_${endDate}.pdf`);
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

      const { data, error } = await supabase.rpc("get_points_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_location_id: locationId === "all" ? null : locationId || null,
        p_transaction_type: transactionType === "all" ? null : transactionType || null,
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
        "Member ID": row.membership_id,
        "Customer": row.customer_name,
        "Type": row.transaction_type,
        "Points": row.point,
        "Order": row.related_order_number || "-",
        "Description": row.description,
        "Date": formatDateUtil(row.created_at),
      }));

      exportToExcel(excelData, `Points_Ledger_${startDate}_to_${endDate}`, "Points");
    } catch (err: any) {
      console.error("Export error:", err);
      alert(`Error exporting Excel: ${err.message}`);
    } finally {
      setIsExportingExcel(false);
    }
  };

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

      {/* Points Filters */}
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
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Type</span>
          <Select value={transactionType || "all"} onValueChange={(v) => { setTransactionType(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="purchase_earned">Earned</SelectItem>
              <SelectItem value="redeemed_at_purchase">Redeemed</SelectItem>
              <SelectItem value="weekly_bonus">Weekly Bonus</SelectItem>
              <SelectItem value="referral_bonus">Referral Bonus</SelectItem>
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
                <TableHead className="font-bold text-gray-900 px-4 py-3">Member ID</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Customer</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Type</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Points</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Related Order</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Description</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                    Loading ledger data...
                  </TableCell>
                </TableRow>
              ) : !data?.length ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500 bg-gray-50/50">
                    No point transaction records found for this period.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-900 px-4 py-3">{row.membership_id}</TableCell>
                    <TableCell className="text-gray-900 px-4">
                      <div className="flex flex-col">
                        <span>{row.customer_name}</span>
                        <span className="text-[11px] text-gray-400">{row.customer_email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-4">{getTypeBadge(row.transaction_type)}</TableCell>
                    <TableCell className={`text-right font-bold px-4 ${row.point > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                      {row.point > 0 ? `+${row.point}` : row.point}
                    </TableCell>
                    <TableCell className="text-indigo-600 font-medium px-4">{row.related_order_number || "-"}</TableCell>
                    <TableCell className="text-gray-500 text-xs px-4 max-w-[200px] truncate">{row.description}</TableCell>
                    <TableCell className="text-gray-600 px-4">{formatDateUtil(row.created_at)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter className="bg-gray-50/50 border-t border-gray-100">
              {data.length > 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="font-bold text-gray-900 px-4 py-4">Page Net Movement</TableCell>
                  <TableCell className={`text-right font-bold px-4 ${totals >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {totals >= 0 ? `+${totals}` : totals}
                  </TableCell>
                  <TableCell colSpan={3}></TableCell>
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
