import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { formatDateTimeFull } from "@/utils/date";
import type { WebhookLog } from "./useWebhookLogs";

const getStatusBadge = (status: string) => {
  switch (status) {
    case "processed":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Processed</Badge>;
    case "failed":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Failed</Badge>;
    case "pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export const webhookLogColumns: ColumnDef<WebhookLog>[] = [
  {
    accessorKey: "created_at",
    header: "Timestamp",
    cell: ({ row }) => formatDateTimeFull(row.getValue("created_at")),
  },
  {
    accessorKey: "event_type",
    header: "Event Type",
    cell: ({ row }) => (
      <code className="px-1 py-0.5 rounded bg-gray-100 text-xs font-mono text-blue-700">
        {row.getValue("event_type")}
      </code>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => getStatusBadge(row.getValue("status")),
  },
  {
    accessorKey: "stripe_event_id",
    header: "Event ID",
    cell: ({ row }) => (
      <span className="font-mono text-[10px] text-gray-500">
        {row.getValue("stripe_event_id")}
      </span>
    ),
  },
  // {
  //   accessorKey: "stripe_request_id",
  //   header: "Request ID",
  //   cell: ({ row }) => {
  //     const id = row.original.stripe_request_id;
  //     return (
  //       <span className="font-mono text-[10px] text-gray-400">
  //         {id || "-"}
  //       </span>
  //     );
  //   },
  // },
  {
    id: "stripe_payment_intent_id",
    header: "Payment Intent",
    cell: ({ row }) => {
      const id = row.original.stripe_payment_intent_id;
      return (
        <span className="font-mono text-[10px] text-gray-400">
          {id || "-"}
        </span>
      );
    },
  },
  {
    accessorKey: "error_message",
    header: "Error",
    cell: ({ row }) => {
      const msg = row.getValue("error_message") as string;
      if (!msg) return "-";
      return (
        <span className="text-xs text-red-600 truncate max-w-[200px]" title={msg}>
          {msg}
        </span>
      );
    },
  },
];
