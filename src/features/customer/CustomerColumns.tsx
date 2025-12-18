// features/customers/customerColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { CustomerForm } from "./CustomerForm";
import { useDeleteCustomer } from "./useCustomers";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Customer = Tables<"profiles">;

function CustomerActions({ customer }: { customer: Customer }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteCustomer = useDeleteCustomer();

  const handleDelete = () => {
    deleteCustomer.mutate(customer.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <CustomerForm id={customer.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </CustomerForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteCustomer.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Customer"
        description={`Are you sure you want to delete customer "${customer.membership_id}"? This action will mark the customer as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const CustomerColumns: ColumnDef<Customer>[] = [
  {
    accessorKey: "membership_id",
    header: "Membership ID",
  },
  {
    accessorKey: "membership_status",
    header: "Membership Status",
    cell: ({ row }) => {
      const status = row.original.membership_status;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 'active' ? 'bg-green-100 text-green-800' :
          status === 'expired' ? 'bg-red-100 text-red-800' :
          status === 'pending_payment' ? 'bg-yellow-100 text-yellow-800' :
          status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {status === 'pending_payment' ? 'Pending Payment' :
           status === 'active' ? 'Active' :
           status === 'expired' ? 'Expired' :
           status === 'cancelled' ? 'Cancelled' :
           'Unknown'}
        </span>
      );
    },
  },
  {
    accessorKey: "membership_type",
    header: "Membership Type",
    cell: ({ row }) => {
      const type = row.original.membership_type;
      return (
        <span className="capitalize">
          {type === 'none' ? 'None' :
           type === 'regular' ? 'Regular' :
           type === 'silver_prepay' ? 'Silver Prepay' :
           type === 'gold_prepay' ? 'Gold Prepay' :
           'None'}
        </span>
      );
    },
  },
  {
    accessorKey: "total_points",
    header: "Points",
    cell: ({ row }) => row.original.total_points || 0,
  },
  {
    accessorKey: "preferred_language",
    header: "Language",
    cell: ({ row }) => {
      const language = row.original.preferred_language;
      return (
        <span className="capitalize">
          {language || 'English'}
        </span>
      );
    },
  },
  // {
  //   accessorKey: "membership_start_date",
  //   header: "Start Date",
  //   cell: ({ row }) => {
  //     const date = row.original.membership_start_date;
  //     return date ? new Date(date).toLocaleDateString() : 'N/A';
  //   },
  // },
  // {
  //   accessorKey: "membership_end_date",
  //   header: "End Date",
  //   cell: ({ row }) => {
  //     const date = row.original.membership_end_date;
  //     return date ? new Date(date).toLocaleDateString() : 'N/A';
  //   },
  // },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const customer = row.original;
      
      return <CustomerActions customer={customer} />;
    },
  },
];
