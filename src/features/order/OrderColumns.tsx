// features/order/OrderColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Trash2, Eye } from "lucide-react";
import { useDeleteOrder } from "./useOrders";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";
import { Link } from "react-router";

type Order = Tables<"orders">;
type OrderWithRelations = Order & {
  profiles?: {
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
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteOrder = useDeleteOrder();

  const handleDelete = () => {
    deleteOrder.mutate(order.id.toString());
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
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteOrder.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Order"
        description={`Are you sure you want to delete order ${order.id}? This action will mark the order as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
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
      const user = row.original.profiles;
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
          status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          status === 'cancelled' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {status === 'pending' ? 'Pending' :
           status === 'confirmed_by_agent' ? 'Confirmed' :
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
          ${amount ? `${parseFloat(amount.toString()).toFixed(2)}` : '$0.00'}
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
