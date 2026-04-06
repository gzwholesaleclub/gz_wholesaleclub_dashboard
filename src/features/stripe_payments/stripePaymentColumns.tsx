import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { formatDateTimeFull } from "@/utils/date";
import { formatUSD } from "@/utils/currency";
import type { StripePayment } from "./useStripePayments";
import { ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/ui/copy-button";

const getStatusBadge = (status: StripePayment["status"]) => {
  if (!status) return <Badge variant="outline">Unknown</Badge>;
  switch (status) {
    case "success":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Success</Badge>;
    case "failed":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Failed</Badge>;
    case "processing":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Processing</Badge>;
    case "initiated":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Initiated</Badge>;
    case "requires_action":
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Action Required</Badge>;
    case "canceled":
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">Canceled</Badge>;
    case "refunded":
      return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">Refunded</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export const stripePaymentColumns: ColumnDef<StripePayment>[] = [
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => formatDateTimeFull(row.getValue("created_at")),
  },
  {
    accessorKey: "profiles.full_name",
    header: "Customer",
    cell: ({ row }) => row.original.profiles?.full_name || row.original.profiles?.email || "Unknown",
  },
  {
    accessorKey: "payment_type",
    header: "Type",
    cell: ({ row }) => (
      <span className="capitalize">{row.getValue("payment_type")}</span>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => formatUSD(row.getValue("amount")),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => getStatusBadge(row.getValue("status")),
  },
  {
    accessorKey: "order.order_number",
    header: "Order #",
    cell: ({ row }) => row.original.order?.order_number || "-",
  },
  {
    accessorKey: "stripe_payment_intent_id",
    header: "Stripe Intent ID",
    cell: ({ row }) => {
      const id = row.getValue("stripe_payment_intent_id") as string;
      if (!id) return "-";
      return (
        <div className="flex items-center gap-1 font-mono text-xs">
          <span className="truncate max-w-[100px]">{id}</span>
          <CopyButton value={id} />
          <a
            href={`https://dashboard.stripe.com/payments/${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 ml-1"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      );
    },
  },
];
