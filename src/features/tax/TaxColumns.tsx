import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { TaxForm } from "./TaxForm";
import { useDeleteTax, type Tax } from "./useTaxes";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import { formatDateLong } from "@/utils/date";

function TaxActions({ tax }: { tax: Tax }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteTax = useDeleteTax();

  const handleDelete = () => {
    deleteTax.mutate(tax.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <TaxForm id={tax.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </TaxForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteTax.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Tax"
        description={`Are you sure you want to delete "${tax.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const TaxColumns: ColumnDef<Tax>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "percentage",
    header: "Percentage",
    cell: ({ row }) => {
      const percentage = row.original.percentage;
      return (
        <span className="font-medium">
          {percentage.toFixed(2)}%
        </span>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const tax = row.original;
      return tax.is_active !== false ? (
        <Badge variant="secondary">Active</Badge>
      ) : (
        <Badge variant="outline">Inactive</Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created At",
    cell: ({ row }) => {
      const date = row.original.created_at;
      return formatDateLong(date || "");
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const tax = row.original;
      return <TaxActions tax={tax} />;
    },
  },
];
