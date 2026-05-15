// features/referral/referralColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "../../types/supabase";
import { formatDateLong} from "@/utils/date";

type Referral = Tables<"referrals"> & {
  referrer?: { full_name: string | null } | null;
  referee?: { full_name: string | null } | null;
};


export const ReferralColumns: ColumnDef<Referral>[] = [
  {
    accessorKey: "referrer.full_name",
    header: "Referrer Name",
    cell: ({ row }) => {
      const name = row.original.referrer?.full_name;
      return name || "-";
    },
  },
  {
    accessorKey: "referee.full_name",
    header: "Referee Name",
    cell: ({ row }) => {
      const name = row.original.referee?.full_name;
      return name || "-";
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      
      const getStatusBadge = (status: string) => {
        switch (status) {
          case "pending":
            return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
          case "completed":
            return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
          default:
            return <Badge className="bg-gray-100 text-gray-800">
              {status.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>;
        }
      };
      
      return getStatusBadge(status);
    },
  },
  {
    accessorKey: "bonus_points_awarded",
    header: "Referrer Bonus",
    cell: ({ row }) => {
      const points = row.getValue("bonus_points_awarded") as number;
      return points ? points.toLocaleString() : "0";
    },
  },
  {
    accessorKey: "referee_bonus_points_awarded",
    header: "Referee Bonus",
    cell: ({ row }) => {
      const points = row.original.referee_bonus_points_awarded;
      return points ? points.toLocaleString() : "0";
    },
  },
    {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      return formatDateLong(row.getValue("created_at"));
    },
  },
];
