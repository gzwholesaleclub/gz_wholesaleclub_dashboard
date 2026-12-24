// features/customers/customerColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Archive, ArchiveRestore } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useArchiveCustomer } from "./useCustomers";
// import { CustomerForm } from "./CustomerForm";
import type { Tables } from "../../types/supabase";
import { Link } from "react-router";

type Customer = Tables<"profiles">;

function CustomerActions({ customer }: { customer: Customer }) {
  const archiveCustomer = useArchiveCustomer();
  const [open, setOpen] = useState(false);
  const isArchived = !!customer.is_deleted;

  return (
    <>
      <div className="flex items-center space-x-2">
        {/* <CustomerForm id={customer.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </CustomerForm> */}
        
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/dashboard/customers/${customer.id}`}>
            <Eye className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          title={isArchived ? "Restore customer" : "Archive customer"}
          disabled={archiveCustomer.isPending}
          onClick={() => setOpen(true)}
        >
          {isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
        </Button>
      </div>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={isArchived ? "Restore Customer" : "Archive Customer"}
        description={
          isArchived
            ? `Restore "${customer.full_name}" to the active customers list?`
            : `Archive "${customer.full_name}"? They will be hidden from the customers list but can be restored from the archived list.`
        }
        confirmText={isArchived ? "Restore" : "Archive"}
        cancelText="Cancel"
        onConfirm={() => {
          archiveCustomer.mutate({ id: customer.id, archive: !isArchived });
          setOpen(false);
        }}
        variant={isArchived ? "default" : "destructive"}
      />
    </>
  );
}

export const CustomerColumns: ColumnDef<Customer>[] = [
  {
    accessorKey: "membership_id",
    header: "Membership ID",
    cell: ({ row }) => {
      const customer = row.original;
      return (
        <Link
          to={`/dashboard/customers/${customer.id}`}
          className="text-sm font-semibold hover:text-blue-500 hover:underline cursor-pointer"
        >
          {customer.membership_id}
        </Link>
      );
    }
  },
  {
    accessorKey: "full_name",
    header: "Full Name",
  },
  {
    accessorKey: "is_phone_verified",
    header: "Phone Verified",
    cell: ({ row }) => {
      const verified = row.original.is_phone_verified;
      // Missing until the is_phone_verified migration is applied
      if (verified === undefined) return <span className="text-gray-400">-</span>;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {verified ? 'Verified' : 'Not Verified'}
        </span>
      );
    },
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
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          type === 'none' ? 'bg-gray-100 text-gray-800' :
          type === 'regular' ? 'bg-blue-100 text-blue-800' :
          type === 'silver_prepay' ? 'bg-purple-100 text-purple-800' :
          type === 'gold_prepay' ? 'bg-yellow-100 text-yellow-800' :
          'bg-gray-100 text-gray-800'
        }`}>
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
    cell: ({ row }) => (
      <span className="font-semibold">
        {row.original.total_points || 0}
      </span>
    ),
  },
  {
    accessorKey: "blocked",
    header: "Account Status",
    cell: ({ row }) => {
      const blocked = row.original.blocked;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          blocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
        }`}>
          {blocked ? 'Blocked' : 'Active'}
        </span>
      );
    },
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
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const customer = row.original;
      
      return <CustomerActions customer={customer} />;
    },
  },
];
