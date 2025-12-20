// features/order/OrderColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { OrderForm } from "./OrderForm";
import { useDeleteOrder } from "./useOrders";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Order = Tables<"orders">;

function OrderActions({ order }: { order: Order }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteOrder = useDeleteOrder();

  const handleDelete = () => {
    deleteOrder.mutate(order.id.toString());
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <OrderForm id={order.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </OrderForm>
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

export const OrderColumns: ColumnDef<Order>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
    cell: ({ row }) => {
      const id = row.original.id;
      return (
        <span className="text-sm font-mono">
          {id.slice(0, 8)}...
        </span>
      );
    },
  },
  {
    accessorKey: "user_id",
    header: "Customer",
    cell: ({ row }) => {
      const userId = row.original.user_id;
      return (
        <span className="text-sm text-gray-600">
          {userId ? `Customer ${userId.slice(0, 8)}...` : 'N/A'}
        </span>
      );
    },
  },
  {
    accessorKey: "pickup_location_id",
    header: "Pickup Location",
    cell: ({ row }) => {
      const locationId = row.original.pickup_location_id;
      return (
        <span className="text-sm text-gray-600">
          {locationId ? `Location ${locationId.slice(0, 8)}...` : 'N/A'}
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
          ${amount ? `$${parseFloat(amount.toString()).toFixed(2)}` : '$0.00'}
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
      return date ? new Date(date).toLocaleDateString() : 'N/A';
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
