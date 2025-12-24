import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";
import { formatUSD } from "@/utils/currency";
import { Eye } from "lucide-react";

type PrepayPlan = Tables<"prepay_plans"> & {
  profiles?: { full_name: string | null } | null;
};

const getPlanStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Active</Badge>;
    case "expired":
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Expired</Badge>;
    case "cancelled":
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">Cancelled</Badge>;
    case "pending":
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Pending</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">{status}</Badge>;
  }
};

const getPlanTypeBadge = (planType: string) => {
  switch (planType) {
    case "silver":
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">Silver</Badge>;
    case "gold":
      return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">Gold</Badge>;
    default:
      return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">{planType}</Badge>;
  }
};

export const PrepayPlanColumns: ColumnDef<PrepayPlan>[] = [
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
      return (
        <Link
          to={`/dashboard/prepay-plans/${row.original.id}`}
          className="text-primary hover:underline"
        >
          {fullName || "-"}
        </Link>
      );
    },
  },
  {
    accessorKey: "plan_type",
    header: "Plan Type",
    cell: ({ row }) => {
      const planType = row.getValue("plan_type") as string;
      return getPlanTypeBadge(planType);
    },
  },
  {
    accessorKey: "weekly_deposit_amount",
    header: "Weekly Deposit",
    cell: ({ row }) => {
      const amount = row.getValue("weekly_deposit_amount") as number;
      return formatUSD(amount);
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return getPlanStatusBadge(status);
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      return (
        <Link
          to={`/dashboard/prepay-plans/${row.original.id}`}
          className="text-primary hover:underline inline-flex items-center gap-1"
        >
          <Eye className="h-4 w-4" />
        </Link>
      );
    },
  }
];
