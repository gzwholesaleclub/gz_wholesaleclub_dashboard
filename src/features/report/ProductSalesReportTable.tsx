import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import type { ProductReport } from "./useReports";

export function ProductSalesReportTable({ data, isLoading }: { data: ProductReport[], isLoading: boolean }) {
  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading product performance...</div>;
  if (!data?.length) return <div className="p-8 text-center text-gray-500 border rounded-xl bg-gray-50/50 my-4 mx-4">No product sales found for this period.</div>;

  return (
    <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow>
            <TableHead className="font-bold text-gray-900 px-4">Product</TableHead>
            <TableHead className="font-bold text-gray-900 px-4">Category</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Qty Sold</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Revenue</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, i) => (
            <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
              <TableCell className="font-medium text-gray-700 px-4">{row.product_name}</TableCell>
              <TableCell className="text-gray-600 px-4">{row.category_name}</TableCell>
              <TableCell className="text-right text-gray-600 px-4">{row.quantity_sold}</TableCell>
              <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(Number(row.total_revenue))}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
