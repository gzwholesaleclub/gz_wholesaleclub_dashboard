import { useState } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronRight, Braces } from "lucide-react";
import type { WebhookLog } from "./useWebhookLogs";
import { Button } from "@/components/ui/button";

interface DataTableProps {
  columns: ColumnDef<WebhookLog>[];
  data: WebhookLog[];
  isLoading?: boolean;
}

export function WebhookLogTable({
  columns,
  data,
  isLoading = false,
}: DataTableProps) {
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="rounded-md border overflow-hidden bg-white">
      <Table>
        <TableHeader className="bg-gray-50 border-b">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              <TableHead className="w-[40px]" />
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="uppercase text-xs font-semibold text-gray-700 tracking-wider h-12 px-4 text-left"
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={`skeleton-${index}`} className="border-b">
                <TableCell className="w-[40px]" />
                {columns.map((_, colIndex) => (
                  <TableCell key={`skeleton-cell-${colIndex}`} className="py-3 px-4">
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <>
                <TableRow
                  key={row.id}
                  className="border-b hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => toggleRow(row.id)}
                >
                  <TableCell className="w-[40px] text-center p-0 pr-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                       {expandedRows[row.id] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </TableCell>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3 px-4 text-sm text-left">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
                {expandedRows[row.id] && (
                  <TableRow className="bg-gray-50 shadow-inner">
                    <TableCell colSpan={columns.length + 1} className="p-4">
                      <div className="bg-white rounded border p-4">
                        <div className="flex items-center gap-2 mb-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                          <Braces className="h-4 w-4" />
                          Payload Detail
                        </div>
                        <pre className="text-xs font-mono bg-gray-900 text-gray-100 p-4 rounded overflow-auto max-h-[400px]">
                          {JSON.stringify(row.original.payload, null, 2)}
                        </pre>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length + 1}
                className="h-24 text-center text-gray-500"
              >
                No webhook logs found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
