// features/point_transactions/pointTransactionColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";

type PointTransaction = Tables<"point_transactions"> & {
  profiles?: { full_name: string | null } | null;
  order?:{order_number:string | null}
};

const getTransactionTypeBadge = (type: string) => {
  switch (type) {
    case "purchase_earned":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Purchase Earned</Badge>;
    case "weekly_bonus":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">Weekly Bonus</Badge>;
    case "referral_bonus":
      return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200">Referral Bonus</Badge>;
    case "redeemed_for_purchase":
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Redeemed</Badge>;
    case "refund":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Refund</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
        {type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
      </Badge>;
  }
};


export const PointTransactionColumns: ColumnDef<PointTransaction>[] = [
  {
    accessorKey: "profiles.full_name",
    header: "User Name",
    cell: ({ row }) => {
      const fullName = row.original.profiles?.full_name;
      return fullName || "-";
    },
  },
  {
    accessorKey: "point",
    header: "Points",
    cell: ({ row }) => {
      const amount = row.getValue("point") as number;
      return (
        <span className={amount >= 0 ? "text-green-600" : "text-red-600"}>
          {amount >= 0 ? "+" : ""}{amount}
        </span>
      );
    },
  },
  {
    accessorKey: "transaction_type",
    header: "Type",
    cell: ({ row }) => {
      const type = row.getValue("transaction_type") as string;
      return getTransactionTypeBadge(type);
    },
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "related_order_id",
    header: "Order ID",
    cell: ({ row }) => {
      const orderId = row.original.order?.order_number;
      return orderId || "-";
    },
  },
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return date ? formatDateLong(date) : "-";
    },
  }
];
