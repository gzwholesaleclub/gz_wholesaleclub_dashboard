import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import type { SalesReport } from "./useReports";

export function SalesReportTable({ data, isLoading }: { data: SalesReport[], isLoading: boolean }) {
  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading sales data...</div>;
  if (!data?.length) return <div className="p-8 text-center text-gray-500 border rounded-xl bg-gray-50/50 my-4 mx-4">No sales data found for this period.</div>;

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow>
            <TableHead className="font-bold text-gray-900 px-4">Period</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Orders</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Subtotal</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Tax</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Revenue</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, i) => (
            <TableRow key={i} className="hover:bg-gray-50/50 transition-colors">
              <TableCell className="font-medium text-gray-700 px-4">
                {formatDate(row.period)}
              </TableCell>
              <TableCell className="text-right text-gray-600 px-4">{row.order_count}</TableCell>
              <TableCell className="text-right text-gray-600 px-4">{formatUSD(Number(row.subtotal))}</TableCell>
              <TableCell className="text-right text-gray-600 px-4">{formatUSD(Number(row.tax))}</TableCell>
              <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(Number(row.revenue))}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
