import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Calendar, Loader2 } from "lucide-react";
import { useProductSalesReport } from "./useReports";
import { useAllCategories } from "@/features/category/useCategories";
import { useAllBrands } from "@/features/brand/useBrands";
import { useAllPickupLocations } from "@/features/pickup_location/usePickupLocations";
import { supabase } from "@/lib/supabase";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getStartOfMonth, getToday, formatDateToISO } from "@/utils/date";
import { exportToExcel } from "@/utils/excel";

export function ProductSalesReportTable() {
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [activePreset, setActivePreset] = useState("custom");
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [brandId, setBrandId] = useState<string | undefined>();
  const [locationId, setLocationId] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const pageSize = 20;

  const { data: categories = [] } = useAllCategories();
  const { data: brands = [] } = useAllBrands();
  const { data: locations = [] } = useAllPickupLocations();

  const { data: reportData, isLoading } = useProductSalesReport({
    date_from: startDate,
    date_to: endDate,
    category_id: categoryId,
    brand_id: brandId,
    location_id: locationId,
    page,
    page_size: pageSize
  });

  const { data = [], summary = {} as any, pagination = {} as any } = reportData || {};

  const totals = data.reduce((acc, curr) => ({
    units: acc.units + curr.units_sold,
    revenue: acc.revenue + curr.revenue,
    tax: acc.tax + curr.tax_collected,
  }), { units: 0, revenue: 0, tax: 0 });

  const metrics = [
    { label: "Total products", value: summary.total_products_count || 0 },
    { label: "Total units sold", value: (summary.total_units_sold || 0).toLocaleString() },
    { label: "Total revenue", value: formatUSD(summary.total_revenue || 0) },
    { label: "Total tax collected", value: formatUSD(summary.total_tax_collected || 0) },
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

      const { data, error } = await supabase.rpc("get_product_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_category_id: categoryId === "all" ? null : categoryId || null,
        p_brand_id: brandId === "all" ? null : brandId || null,
        p_location_id: locationId || null,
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
      doc.text("Product Sales Report", 14, 15);

      // Metadata (filters)
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 25);
      if (categoryId && categoryId !== "all") doc.text(`Category: ${categories.find((c: any) => c.id === categoryId)?.name_en || 'All'}`, 14, 30);
      if (brandId && brandId !== "all") doc.text(`Brand: ${brands.find((b: any) => b.id === brandId)?.name_en || 'All'}`, 14, 35);
      if (locationId) doc.text(`Location: ${locations.find((l: any) => l.id === locationId)?.name || 'All'}`, 14, 40);

      // Totals summary
      doc.setTextColor(0);
      doc.text(`Total Products: ${exportSummary.total_products_count || 0}`, 140, 25);
      doc.text(`Units Sold: ${exportSummary.total_units_sold || 0}`, 140, 30);
      doc.text(`Total Revenue: $${(exportSummary.total_revenue || 0).toFixed(2)}`, 140, 35);

      const tableData = exportData.map((row: any) => [
        row.quantity_label && row.quantity_label !== "-" ? `${row.product_name}\n(${row.quantity_label})` : row.product_name,
        row.category_name,
        row.brand_name || "-",
        row.units_sold,
        `$${(row.tax_collected || 0).toFixed(2)}`,
        `$${(row.revenue || 0).toFixed(2)}`,
        row.points_issued
      ]);

      autoTable(doc, {
        startY: locationId ? 50 : 45,
        head: [['Product Name', 'Category', 'Brand', 'Sold', 'Tax Col.', 'Revenue', 'Points']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [63, 63, 70] },
      });

      doc.save(`Product_Report_${startDate}_to_${endDate}.pdf`);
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

      const { data, error } = await supabase.rpc("get_product_report", {
        p_date_from: startDate || null,
        p_date_to: endDate || null,
        p_category_id: categoryId === "all" ? null : categoryId || null,
        p_brand_id: brandId === "all" ? null : brandId || null,
        p_location_id: locationId || null,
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
        "Product Name": row.quantity_label && row.quantity_label !== "-" ? `${row.product_name}\n(${row.quantity_label})` : row.product_name,
        "Category": row.category_name,
        "Brand": row.brand_name || "-",
        "Sold": row.units_sold,
        "Tax Col.": row.tax_collected,
        "Revenue": row.revenue,
        "Points": row.points_issued,
      }));

      exportToExcel(excelData, `Product_Report_${startDate}_to_${endDate}`, "Products");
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

      {/* Product Filters */}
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
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Category</span>
          <Select value={categoryId || "all"} onValueChange={(v) => { setCategoryId(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name_en}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Brand</span>
          <Select value={brandId || "all"} onValueChange={(v) => { setBrandId(v === "all" ? undefined : v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="All brands" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="all">All brands</SelectItem>
              {brands.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>{brand.name_en}</SelectItem>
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
                <TableHead className="font-bold text-gray-900 px-4 py-3">Product Name</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Category</TableHead>
                <TableHead className="font-bold text-gray-900 px-4">Brand</TableHead>
                <TableHead className="font-bold text-gray-900 text-center px-4">Sold</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Tax Col.</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Revenue</TableHead>
                <TableHead className="font-bold text-gray-900 text-right px-4">Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                    Loading product report...
                  </TableCell>
                </TableRow>
              ) : !data?.length ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-gray-500 bg-gray-50/50">
                    No product sales data found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
                    <TableCell className="font-medium text-gray-900 px-4 py-3">
                      <div className="flex flex-col">
                        <span>{row.product_name}</span>
                        <span className="text-[11px] text-gray-400">{row.quantity_label || "-"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600 px-4">{row.category_name}</TableCell>
                    <TableCell className="text-gray-600 px-4">{row.brand_name || "-"}</TableCell>
                    <TableCell className="text-center font-medium px-4">{row.units_sold}</TableCell>
                    <TableCell className="text-right text-gray-600 px-4">{formatUSD(row.tax_collected)}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-600 px-4">{formatUSD(row.revenue)}</TableCell>
                    <TableCell className="text-right text-indigo-600 font-medium px-4">{row.points_issued}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter className="bg-gray-50/50 border-t border-gray-100">
              {data.length > 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="font-bold text-gray-900 px-4 py-4">Page Totals</TableCell>
                  <TableCell className="text-center font-bold text-gray-900 px-4">{totals.units}</TableCell>
                  <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(totals.tax)}</TableCell>
                  <TableCell className="text-right font-bold text-emerald-600 px-4">{formatUSD(totals.revenue)}</TableCell>
                  <TableCell colSpan={1}></TableCell>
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
