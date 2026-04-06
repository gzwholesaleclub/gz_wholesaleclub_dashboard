import { useState, Fragment } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable,
  type ExpandedState,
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
import { formatDateLong } from "@/utils/date";
import { formatUSD } from "@/utils/currency";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  isLoading?: boolean;
}

export function MembershipPaymentTable<TData>({
  columns,
  data,
  isLoading = false,
}: DataTableProps<TData>) {
  const [expanded, setExpanded] = useState<ExpandedState>({});

  const table = useReactTable({
    data,
    columns,
    state: {
      expanded,
    },
    onExpandedChange: setExpanded,
    getExpandedRowModel: getExpandedRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getRowCanExpand: () => true,
    manualSorting: true,
    manualPagination: true,
  });

  return (
    <div className="rounded-md border overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50 border-b">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="cursor-pointer uppercase text-xs font-semibold text-gray-700 tracking-wider h-12 px-4"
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
        <TableBody className="bg-white">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={`skeleton-${index}`} className="border-b">
                {columns.map((_, colIndex) => (
                  <TableCell
                    key={`skeleton-cell-${colIndex}`}
                    className="py-3 px-4"
                  >
                    <Skeleton className="h-4 w-full" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row, index) => (
              <Fragment key={row.id}>
                <TableRow
                  data-state={row.getIsSelected() && "selected"}
                  className={`border-b ${index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                    } hover:bg-gray-50 transition-colors cursor-pointer`}
                  onClick={() => row.toggleExpanded()}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3 px-4 text-sm">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
                {row.getIsExpanded() && (
                  <TableRow className="bg-blue-50/20 border-b">
                    <TableCell colSpan={columns.length} className="p-0">
                      <div className="p-4 bg-gray-50/50">
                        <div className="mb-2 px-1">
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                            Related Stripe Payments
                          </h4>
                        </div>
                        <div className="rounded-md border bg-white shadow-sm overflow-hidden">
                          <Table>
                            <TableHeader className="bg-gray-100/80">
                              <TableRow>
                                <TableHead className="h-8 text-[10px] py-1 px-3">Date</TableHead>
                                <TableHead className="h-8 text-[10px] py-1 px-3">Status</TableHead>
                                <TableHead className="h-8 text-[10px] py-1 px-3">Amount</TableHead>
                                <TableHead className="h-8 text-[10px] py-1 px-3">Stripe Intent ID</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {(row.original as any).stripe_history && (row.original as any).stripe_history.length > 0 ? (
                                (row.original as any).stripe_history.map((stripe: any) => (
                                  <TableRow key={stripe.id} className="hover:bg-gray-50/80">
                                    <TableCell className="py-2 px-3 text-xs text-gray-600">
                                      {stripe.created_at ? formatDateLong(new Date(stripe.created_at)) : "-"}
                                    </TableCell>
                                    <TableCell className="py-2 px-3 text-xs">
                                      <Badge variant="outline" className={`text-[10px] h-5 ${stripe.status === 'success' ? 'border-green-200 bg-green-50 text-green-700' :
                                          stripe.status === 'failed' ? 'border-red-200 bg-red-50 text-red-700' :
                                            'border-gray-200 bg-gray-50 text-gray-700'
                                        }`}>
                                        {(stripe.status || 'unknown').toUpperCase()}
                                      </Badge>
                                    </TableCell>
                                    <TableCell className="py-2 px-3 text-xs font-medium text-gray-700">
                                      {formatUSD(stripe.amount)}
                                    </TableCell>
                                    <TableCell className="py-2 px-3 text-[10px] text-gray-400 font-mono">
                                             <div className="flex items-center gap-1 font-mono text-xs">
          <span className="truncate max-w-[100px]">{stripe.stripe_payment_intent_id}</span>
          <CopyButton value={stripe.stripe_payment_intent_id} />
          <a
            href={`https://dashboard.stripe.com/payments/${stripe.stripe_payment_intent_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 ml-1"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={5} className="py-4 text-center text-xs text-gray-400 italic">
                                    No related Stripe payments found.
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-gray-500"
              >
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
