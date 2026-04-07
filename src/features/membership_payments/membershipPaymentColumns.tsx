import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { type MembershipPayment } from "./useMembershipPayments";
import { formatDateLong } from "@/utils/date";
import { ChevronDown, ChevronRight } from "lucide-react";
import { formatUSD } from "@/utils/currency";


export const MembershipPaymentColumns: ColumnDef<MembershipPayment>[] = [
  {
    id: "expander",
    header: () => null,
    cell: ({ row }) => {
      return (
        <div className="flex items-center justify-center">
          {row.getIsExpanded() ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      return formatDateLong(row.getValue("created_at"));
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
      const stripePayment = row.original.stripe_payments;
      if (!stripePayment) return "-";

      const status = stripePayment.status;
      return (
        <Badge
          className={
            status === "success"
              ? "bg-green-100 text-green-800"
              : status === "failed"
              ? "bg-red-100 text-red-800"
              : status === "processing"
              ? "bg-yellow-100 text-yellow-800"
              : status === "requires_action"
              ? "bg-orange-100 text-orange-800"
              : status === "refunded"
              ? "bg-purple-100 text-purple-800"
              : status === "canceled"
              ? "bg-gray-100 text-gray-800"
              : "bg-blue-100 text-blue-800"
          }
        >
          {(status || "unknown").toUpperCase().replace("_", " ")}
        </Badge>
      );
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
    accessorKey: "payment_source",
    header: "Source",
    cell: ({ row }) => {
      const source = row.getValue("payment_source") as string;
      return (
        <Badge
          variant="outline"
          className={
            source === "coupon"
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : "bg-blue-50 text-blue-700 border-blue-200"
          }
        >
          {(source || "stripe").toUpperCase()}
        </Badge>
      );
    },
  },
  {
    id: "membership_period",
    header: "Membership Period",
    cell: ({ row }) => {
      const from = row.original.membership_from;
      const to = row.original.membership_to;
      if (!from || !to) return "-";
      return (
        <div className="flex flex-col text-xs">
          <span>From: {formatDateLong(from)}</span>
          <span>To: {formatDateLong(to)}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "is_renewal",
    header: "Renewal",
    cell: ({ row }) => {
      const isRenewal = row.getValue("is_renewal") as boolean;
      return isRenewal ? (
        <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50/50">
          Renewal
        </Badge>
      ) : (
        <Badge variant="outline" className="text-gray-500">
          New
        </Badge>
      );
    },
  },
  // {
  //   accessorKey: "auto_renew",
  //   header: "Auto Renew",
  //   cell: ({ row }) => {
  //     const autoRenew = row.getValue("auto_renew") as boolean;
  //     return autoRenew ? (
  //       <div className="flex items-center justify-start">
  //         <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
  //           <Check className="h-5 w-5 text-green-600" />
  //         </div>
  //       </div>
  //     ) : (
  //       <div className="flex items-center justify-start">
  //         <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
  //           <X className="h-5 w-5 text-red-600" />
  //         </div>
  //       </div>
  //     );
  //   },
  // },
];