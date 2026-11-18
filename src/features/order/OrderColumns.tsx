// features/order/OrderColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Receipt, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { fetchOrderForReceipt, generateOrderReceipt } from "@/utils/orderReceipt";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";
import { Link } from "react-router";
import { formatUSD } from "@/utils/currency";

type Order = Tables<"orders">;
type OrderWithRelations = Order & {
  customer?: {
    full_name: string | null;
  };
  pickup_locations?: {
    name: string;
    address: string;
  };
  order_number?: string;
};

interface OrderActionsProps {
  order: OrderWithRelations;
}

function OrderActions({ order }: OrderActionsProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleReceipt = async () => {
    try {
      setIsGenerating(true);
      generateOrderReceipt(await fetchOrderForReceipt(order.id));
    } catch (err: any) {
      toast.error(`Failed to generate receipt: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <div className="flex items-center ">
        <Button 
          variant="ghost" 
          size="sm"
          asChild
        >
          <Link to={`/dashboard/orders/${order.id}`}>
            <Eye className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          title="Download receipt"
          onClick={handleReceipt}
          disabled={isGenerating}
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Receipt className="h-4 w-4" />}
        </Button>
      </div>
    </>
  );
}

export const OrderColumns: ColumnDef<OrderWithRelations>[] = [
  {
    accessorKey: "id",
    header: "Order Number",
    cell: ({ row }) => {
      const order = row.original;
      
      return (
        <Link
          to={`/dashboard/orders/${order.id}`}
          className="text-sm font-semibold hover:text-blue-500 hover:underline cursor-pointer"
        >
          {order.order_number || order.id}
        </Link>
      );
    },
  },
  {
    accessorKey: "user_id",
    header: "Customer",
    cell: ({ row }) => {
      const user = row.original.customer;
      return (
        <span className="text-sm text-gray-600">
          {user?.full_name || '-'}
        </span>
      );
    },
  },
  {
    accessorKey: "pickup_location_id",
    header: "Pickup Location",
    cell: ({ row }) => {
      const location = row.original.pickup_locations;
      return (
        <span className="text-sm text-gray-600">
          {location?.name || '-'}
        </span>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 'completed' ? 'bg-green-100 text-green-800' :
          status === 'confirmed_by_agent' ? 'bg-blue-100 text-blue-800' :
          status === 'ready_to_pickup' ? 'bg-cyan-100 text-cyan-800' :
          status === 'out_for_delivery' ? 'bg-indigo-100 text-indigo-800' :
          status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          status === 'cancelled' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {status === 'pending' ? 'Pending' :
           status === 'confirmed_by_agent' ? 'Confirmed' :
           status === 'ready_to_pickup' ? 'Ready to Pickup' :
           status === 'out_for_delivery' ? 'Out for Delivery' :
           status === 'completed' ? 'Completed' :
           status === 'cancelled' ? 'Cancelled' :
           status}
        </span>
      );
    },
  },
  {
    accessorKey: "payment_method",
    header: "Payment Method",
    cell: ({ row }) => {
      const method = row.original.payment_method;
      return (
        <span className="text-sm">
          {method === 'points' ? 'Points' :
           method === 'cash_at_pickup' ? 'Cash at Pickup' :
           method}
        </span>
      );
    },
  },
  {
    accessorKey: "total_amount",
    header: "Total Amount",
    cell: ({ row }) => {
      const amount = row.original.total_amount;
      return (
        <span className="text-sm font-medium">
          {amount ? formatUSD(amount) : '0.00'}
        </span>
      );
    },
  },
  {
    accessorKey: "total_points_redeemed",
    header: "Points Redeemed",
    cell: ({ row }) => {
      const points = row.original.total_points_redeemed;
      return (
        <span className="text-sm font-medium">
          {points?.toLocaleString() || '0'}
        </span>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const date = row.original.created_at;
      return date ? formatDateLong(date) : 'N/A';
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const order = row.original;
      
      return <OrderActions order={order} />;
    },
  },
];
