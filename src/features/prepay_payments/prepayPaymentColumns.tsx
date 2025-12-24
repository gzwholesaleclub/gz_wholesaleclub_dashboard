import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";
import { formatUSD } from "@/utils/currency";

type PrepayPayment = Tables<"prepay_payments">;

const getPaymentStatusBadge = (status: string) => {
  switch (status) {
    case "success":
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
          Success
        </Badge>
      );
    case "failed":
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
          Failed
        </Badge>
      );
    case "initiated":
      return (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
          Initiated
        </Badge>
      );
    case "refunded":
      return (
        <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">
          Refunded
        </Badge>
      );
    default:
      return (
        <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
          {status}
        </Badge>
      );
  }
};

export const PrepayPaymentColumns: ColumnDef<PrepayPayment>[] = [
  {
    accessorKey: "deposit_date",
    header: "Deposit Date",
    cell: ({ row }) => {
      const date = row.getValue("deposit_date") as string;
      return date ? formatDateLong(date) : "-";
    },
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
    accessorKey: "provider_reference",
    header: "Reference",
    cell: ({ row }) => {
      const ref = row.getValue("provider_reference") as string;
      return ref || "-";
    },
  }
];
