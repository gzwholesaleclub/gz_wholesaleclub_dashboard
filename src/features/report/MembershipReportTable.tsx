import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, Loader2 } from "lucide-react";
import { useMembershipReport } from "./useReports";
import { getStartOfMonth, getToday, formatDate as formatDateUtil } from "@/utils/date";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { exportToExcel } from "@/utils/excel";

export function MembershipReportTable() {
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [membershipType, setMembershipType] = useState<string | undefined>();
  const [membershipStatus, setMembershipStatus] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const pageSize = 20;

  const { data: reportData, isLoading } = useMembershipReport({
    interval: "daily",
    date_from: startDate,
    date_to: endDate,
    membership_type: membershipType,
    membership_status: membershipStatus,
    page,
    page_size: pageSize
  });

  const { data = [], summary = {} as any, pagination = {} as any } = reportData || {};

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading membership report...</div>;
  if (!data?.length) return <div className="p-8 text-center text-gray-500 border rounded-xl bg-gray-50/50 my-4 mx-4">No membership data found.</div>;

  const getTypeBadge = (type: string) => {
    if (!type) return null;
    switch (type.toLowerCase()) {
      case 'regular': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none rounded-full px-3">Regular</Badge>;
      case 'silver_prepay': return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none rounded-full px-3">Silver</Badge>;
      case 'gold_prepay': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none rounded-full px-3">Gold</Badge>;
      default: return <Badge variant="outline" className="rounded-full px-3">{type}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    if (!status) return null;
    switch (status.toLowerCase()) {
      case 'active': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none rounded-full px-3 uppercase text-[10px] font-bold">Active</Badge>;
      case 'expired': return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none rounded-full px-3 uppercase text-[10px] font-bold">Expired</Badge>;
      case 'cancelled': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none rounded-full px-3 uppercase text-[10px] font-bold">Cancelled</Badge>;
      default: return <Badge variant="outline" className="rounded-full px-3 text-[10px] uppercase font-bold">{status}</Badge>;
    }
  };

  const totals = data.reduce((acc, curr) => ({
    paid: acc.paid + curr.total_membership_paid,
    spent: acc.spent + curr.total_spent,
    orders: acc.orders + curr.total_orders,
  }), { paid: 0, spent: 0, orders: 0 });

  const metrics = [
    { label: "Active members", value: (summary.active_members || 0).toLocaleString() },
    { label: "Regular members", value: (summary.regular_members || 0).toLocaleString() },
    { label: "Membership revenue", value: formatUSD(summary.total_membership_revenue || 0) },
    { label: "Expired / cancelled", value: (summary.expired_members || 0) + (summary.cancelled_members || 0) },
  ];

  const handleExportPDF = async () => {
    try {
      setIsExportingPDF(true);

      const { data, error } = await supabase.rpc("get_membership_report", {
        p_interval: "daily",
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_membership_type: membershipType || null,
        p_membership_status: membershipStatus || null,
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
      doc.text("Membership Report", 14, 15);

      // Metadata (filters)
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 25);
      if (membershipType) doc.text(`Type: ${membershipType}`, 14, 30);
      if (membershipStatus) doc.text(`Status: ${membershipStatus}`, 14, 35);

      // Totals summary
      doc.setTextColor(0);
      doc.text(`Active Members: ${exportSummary.active_members || 0}`, 140, 25);
      doc.text(`Revenue: $${(exportSummary.total_membership_revenue || 0).toFixed(2)}`, 140, 30);

      const tableData = exportData.map((row: any) => [
        row.membership_id,
        row.full_name,
        row.location_name || "-",
        row.membership_type,
        row.membership_status,
        row.membership_end_date ? formatDateUtil(row.membership_end_date) : "-",
        `$${(row.total_membership_paid || 0).toFixed(2)}`,
        row.total_orders,
        `$${(row.total_spent || 0).toFixed(2)}`,
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Member ID', 'Full Name', 'Location', 'Type', 'Status', 'Expiry', 'Paid', 'Orders', 'Spent']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [63, 63, 70] },
      });

      doc.save(`Membership_Report_${startDate}_to_${endDate}.pdf`);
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

      const { data, error } = await supabase.rpc("get_membership_report", {
        p_interval: "daily",
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_membership_type: membershipType || null,
        p_membership_status: membershipStatus || null,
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
        "Full Name": row.full_name,
        "Location": row.location_name || "-",
        "Type": row.membership_type,
        "Status": row.membership_status,
        "Expiry": row.membership_end_date ? formatDateUtil(row.membership_end_date) : "-",
        "Paid": row.total_membership_paid,
        "Orders": row.total_orders,
        "Total Spent": row.total_spent,
      }));

      exportToExcel(excelData, `Membership_Report_${startDate}_to_${endDate}`, "Members");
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

      {/* Membership Filters */}
      <div className="flex flex-wrap items-end gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">From</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} className="w-[160px] h-10 pl-9 rounded-xl border-gray-200" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">To</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} className="w-[160px] h-10 pl-9 rounded-xl border-gray-200" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Type</span>
          <Select value={membershipType || "all"} onValueChange={(v) => { setMembershipType(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="regular">Regular</SelectItem>
              <SelectItem value="silver">Silver prepay</SelectItem>
              <SelectItem value="gold">Gold prepay</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Status</span>
          <Select value={membershipStatus || "all"} onValueChange={(v) => { setMembershipStatus(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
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

      <div className="space-y-4">
        <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-gray-50/50">
              <TableRow>
                <TableHead className="font-bold text-gray-900 px-4 py-3">Member ID</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Full Name</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Location</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Type</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Status</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Expiry</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Paid</TableHead>
                <TableHead className="font-bold text-gray-900 text-center px-4">Orders</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Total Spent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, i) => (
                <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                  <TableCell className="font-medium text-gray-900 px-4 py-3">{row.membership_id}</TableCell>
                  <TableCell className="text-gray-900 px-4">
                    <div className="flex flex-col">
                      <span>{row.full_name}</span>
                      <span className="text-[11px] text-gray-400">{row.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600 px-4">{row.location_name}</TableCell>
                  <TableCell className="px-4">{getTypeBadge(row.membership_type)}</TableCell>
                  <TableCell className="px-4">{getStatusBadge(row.membership_status)}</TableCell>
                  <TableCell className="text-gray-600 px-4">{row.membership_end_date || "-"}</TableCell>
                  <TableCell className="text-right font-medium text-gray-900 px-4">{formatUSD(row.total_membership_paid)}</TableCell>
                  <TableCell className="text-center text-gray-600 px-4">{row.total_orders}</TableCell>
                  <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(row.total_spent)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter className="bg-gray-50/50 border-t border-gray-100">
              <TableRow>
                <TableCell colSpan={6} className="font-bold text-gray-900 px-4 py-4">Page Totals</TableCell>
                <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(totals.paid)}</TableCell>
                <TableCell className="text-center font-bold text-gray-900 px-4">{totals.orders}</TableCell>
                <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(totals.spent)}</TableCell>
              </TableRow>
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
