import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, Loader2 } from "lucide-react";
import { useAgentSalesReport } from "./useReports";
import { useAllPickupLocations } from "@/features/pickup_location/usePickupLocations";
import { useAllAgents } from "@/features/agent/useAgents";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getStartOfMonth, getToday, formatDateToISO } from "@/utils/date";
import { exportToExcel } from "@/utils/excel";

export function AgentSalesReportTable() {
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [activePreset, setActivePreset] = useState("custom");
  const [agentId, setAgentId] = useState<string | undefined>();
  const [locationId, setLocationId] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const pageSize = 20;

  const { data: locations = [] } = useAllPickupLocations();
  const { data: agents = [] } = useAllAgents();

  const { data: reportData, isLoading } = useAgentSalesReport({
    date_from: startDate,
    date_to: endDate,
    agent_id: agentId,
    location_id: locationId,
    page,
    page_size: pageSize
  });

  const { data = [], summary = {} as any, pagination = {} as any } = reportData || {};

  const totals = data.reduce((acc, curr) => ({
    total: acc.total + (curr.total_handled || 0),
    completed: acc.completed + (curr.completed_count || 0),
    rejected: acc.rejected + (curr.rejected_count || 0),
    revenue: acc.revenue + (curr.revenue_generated || 0),
    points: acc.points + (curr.points_issued || 0),
  }), { total: 0, completed: 0, rejected: 0, revenue: 0, points: 0 });

  const metrics = [
    { label: "Total agents", value: summary.total_agents_active || 0 },
    { label: "Total orders handled", value: (summary.total_orders_processed || 0).toLocaleString() },
    { label: "Total revenue", value: formatUSD(summary.total_revenue || 0) },
    { label: "Avg completion rate", value: Number(summary.avg_completion_rate || 0).toFixed(2) + "%" },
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

      const { data, error } = await supabase.rpc("get_agent_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_agent_id: agentId === "all" ? null : agentId || null,
        p_location_id: locationId === "all" ? null : locationId || null,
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
      doc.text("Agent Performance Report", 14, 15);

      // Metadata (filters)
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 25);
      if (agentId && agentId !== "all") doc.text(`Agent: ${agents.find((a: any) => a.id === agentId)?.full_name || 'All'}`, 14, 30);
      if (locationId && locationId !== "all") doc.text(`Location: ${locations.find((l: any) => l.id === locationId)?.name || 'All'}`, 14, 35);

      // Totals summary
      doc.setTextColor(0);
      doc.text(`Active Agents: ${exportSummary.total_agents_active || 0}`, 140, 25);
      doc.text(`Total Orders: ${exportSummary.total_orders_processed || 0}`, 140, 30);
      doc.text(`Total Revenue: $${(exportSummary.total_revenue || 0).toFixed(2)}`, 140, 35);

      const tableData = exportData.map((row: any) => [
        row.agent_name,
        row.assigned_location || "-",
        row.total_handled,
        row.completed_count,
        row.rejected_count,
        `$${(row.revenue_generated || 0).toFixed(2)}`,
        row.points_issued,
        `${Number(row.completion_rate).toFixed(2)}%`,
        `${Number(row.rejection_rate).toFixed(2)}%`
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Agent Name', 'Location', 'Total', 'Done', 'Rej', 'Revenue', 'Points', 'Done %', 'Rej %']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [63, 63, 70] },
      });

      doc.save(`Agent_Report_${startDate}_to_${endDate}.pdf`);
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

      const { data, error } = await supabase.rpc("get_agent_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_agent_id: agentId === "all" ? null : agentId || null,
        p_location_id: locationId === "all" ? null : locationId || null,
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
        "Agent Name": row.agent_name,
        "Location": row.assigned_location || "-",
        "Total Handled": row.total_handled,
        "Completed": row.completed_count,
        "Rejected": row.rejected_count,
        "Revenue": row.revenue_generated,
        "Points": row.points_issued,
        "Completion %": `${Number(row.completion_rate).toFixed(2)}%`,
        "Rejection %": `${Number(row.rejection_rate).toFixed(2)}%`,
      }));

      exportToExcel(excelData, `Agent_Report_${startDate}_to_${endDate}`, "Agents");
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

      {/* Agent Filters */}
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
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Agent</span>
          <Select value={agentId || "all"} onValueChange={(v) => { setAgentId(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All agents" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All agents</SelectItem>
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>{agent.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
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
                <TableHead className="font-bold text-gray-900 px-4 py-3">Agent Name</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Location</TableHead>
                <TableHead className="font-bold text-gray-900 text-center px-4">Total</TableHead>
                <TableHead className="font-bold text-gray-900 text-center px-4 text-emerald-600">Done</TableHead>
                <TableHead className="font-bold text-gray-900 text-center px-4 text-rose-600">Rej</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Revenue</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Points</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Done %</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Rej %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10 text-gray-500">
                    Loading agent data...
                  </TableCell>
                </TableRow>
              ) : !data?.length ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-10 text-gray-500 bg-gray-50/50">
                    No agent performance data found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-900 px-4 py-3">
                      <div className="flex flex-col">
                        <span>{row.agent_name}</span>
                        <span className="text-[11px] text-gray-400">{row.agent_email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 px-4">{row.assigned_location || "-"}</TableCell>
                    <TableCell className="text-center font-medium px-4">{row.total_handled}</TableCell>
                    <TableCell className="text-center text-emerald-600 font-medium px-4">{row.completed_count}</TableCell>
                    <TableCell className="text-center text-rose-600 font-medium px-4">{row.rejected_count}</TableCell>
                    <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(row.revenue_generated)}</TableCell>
                    <TableCell className="text-right text-gray-600 px-4">{row.points_issued}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-600 px-4">{Number(row.completion_rate).toFixed(2)}%</TableCell>
                    <TableCell className="text-right font-medium text-rose-600 px-4">{Number(row.rejection_rate).toFixed(2)}%</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter className="bg-gray-50/50 border-t border-gray-100">
              {data.length > 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="font-bold text-gray-900 px-4 py-4">Page Totals</TableCell>
                  <TableCell className="text-center font-bold text-gray-900 px-4">{totals.total}</TableCell>
                  <TableCell className="text-center font-bold text-emerald-600 px-4">{totals.completed}</TableCell>
                  <TableCell className="text-center font-bold text-rose-600 px-4">{totals.rejected}</TableCell>
                  <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(totals.revenue)}</TableCell>
                  <TableCell className="text-right font-bold text-gray-900 px-4">{totals.points}</TableCell>
                  <TableCell colSpan={2}></TableCell>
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
