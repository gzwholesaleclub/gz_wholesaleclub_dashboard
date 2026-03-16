import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatUSD } from "@/utils/currency";
import type { AgentReport } from "./useReports";

export function AgentSalesReportTable({ data, isLoading }: { data: AgentReport[], isLoading: boolean }) {
  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading agent performance...</div>;
  if (!data?.length) return <div className="p-8 text-center text-gray-500 border rounded-xl bg-gray-50/50 my-4 mx-4">No agent performance data found.</div>;

  return (
    <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow>
            <TableHead className="font-bold text-gray-900 px-4">Agent</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Orders</TableHead>
            <TableHead className="font-bold text-gray-900 text-right px-4">Total Sales</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.agent_id} className="hover:bg-gray-50/50 transition-colors">
              <TableCell className="font-medium text-gray-700 px-4">{row.agent_name || "Unknown Agent"}</TableCell>
              <TableCell className="text-right text-gray-600 px-4">{row.total_orders}</TableCell>
              <TableCell className="text-right font-bold text-gray-900 px-4">{formatUSD(Number(row.total_sales))}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
