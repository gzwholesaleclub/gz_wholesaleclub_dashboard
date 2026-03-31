import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { type MembershipPayment } from "./useMembershipPayments";
import { formatDateLong } from "@/utils/date";
import { Check, X } from "lucide-react";
import { formatUSD } from "@/utils/currency";

const getPaymentStatusBadge = (status: string) => {
  switch (status) {
    case "success":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Success</Badge>;
    case "failed":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Failed</Badge>;
    case "initiated":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Initiated</Badge>;
    case "refunded":
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Refunded</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">{status}</Badge>;
  }
};

export const MembershipPaymentColumns: ColumnDef<MembershipPayment>[] = [
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return date ? formatDateLong(date) : "-";
    },
  },
  {
    accessorKey: "profiles.full_name",
    header: "Customer Name",
    cell: ({ row }) => {
      const fullName = row.original.profiles?.full_name;
      return fullName || "-";
    },
  },
  {
    id: "stripe_status",
    header: "Stripe Status",
    cell: ({ row }) => {
      const stripePayment = row.original.stripe_payments?.[0];
      if (!stripePayment) return "-";
      
      const status = stripePayment.status;
      return (
        <Badge className={
          status === 'success' ? 'bg-green-100 text-green-800' :
          status === 'failed' ? 'bg-red-100 text-red-800' :
          status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
          status === 'requires_action' ? 'bg-orange-100 text-orange-800' :
          status === 'refunded' ? 'bg-purple-100 text-purple-800' :
          status === 'canceled' ? 'bg-gray-100 text-gray-800' :
          'bg-blue-100 text-blue-800'
        }>
          {(status || 'unknown').toUpperCase().replace('_', ' ')}
        </Badge>
      );
    }
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = row.getValue("amount") as number;
      return formatUSD(amount);
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return getPaymentStatusBadge(status);
    },
  },
  {
    accessorKey: "payment_provider",
    header: "Provider",
    cell: ({ row }) => {
      const provider = row.getValue("payment_provider") as string;
      return provider || "-";
    },
  },
  {
    accessorKey: "auto_renew",
    header: "Auto Renew",
    cell: ({ row }) => {
      const autoRenew = row.getValue("auto_renew") as boolean;
      return autoRenew ? (
        <div className="flex items-center justify-start">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
            <Check className="h-5 w-5 text-green-600" />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-start">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
            <X className="h-5 w-5 text-red-600" />
          </div>
        </div>
      );
    },
  },
];