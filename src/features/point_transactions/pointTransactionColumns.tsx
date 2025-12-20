// features/point_transactions/pointTransactionColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { PointTransactionForm } from "./PointTransactionForm";
import { useDeletePointTransaction } from "./usePointTransactions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type PointTransaction = Tables<"point_transactions"> & {
  profiles?: { email: string | null } | null;
};

function PointTransactionActions({ pointTransaction }: { pointTransaction: PointTransaction }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deletePointTransaction = useDeletePointTransaction();

  const handleDelete = () => {
    deletePointTransaction.mutate(pointTransaction.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <PointTransactionForm id={pointTransaction.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </PointTransactionForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deletePointTransaction.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Point Transaction"
        description={`Are you sure you want to delete this point transaction for ${pointTransaction.amount} points? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const PointTransactionColumns: ColumnDef<PointTransaction>[] = [
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    },
  },
  {
    accessorKey: "profiles.email",
    header: "User Email",
    cell: ({ row }) => {
      const email = row.original.profiles?.email;
      return email || "N/A";
    },
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = row.getValue("amount") as number;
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
      return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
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
      const orderId = row.getValue("related_order_id") as string;
      return orderId || "N/A";
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const pointTransaction = row.original;
      
      return <PointTransactionActions pointTransaction={pointTransaction} />;
    },
  },
];
