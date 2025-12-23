import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { BrandForm } from "./BrandForm";
import { useDeleteBrand } from "./useBrands";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Brand = Tables<"brands">;

function BrandActions({ brand }: { brand: Brand }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteBrand = useDeleteBrand();

  const handleDelete = () => {
    deleteBrand.mutate(brand.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <BrandForm id={brand.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </BrandForm>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteBrand.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Brand"
        description={`Are you sure you want to delete "${brand.name_en}"? This action will mark the brand as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const BrandColumns: ColumnDef<Brand>[] = [
  {
    id: "image",
    header: "Image",
    cell: ({ row }) => {
      const brand = row.original;
      return brand.image ? (
        <div className="h-10 w-16 rounded overflow-hidden bg-gray-100 border">
          <img
            src={brand.image}
            alt={brand.name_en}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="h-10 w-16 rounded bg-gray-100 border" />
      );
    },
  },
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => {
      const brand = row.original;
      return (
        <div>
          <div className="font-medium">{brand.name_en}</div>
          <div className="text-sm text-gray-500">{brand.name_fr}</div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const brand = row.original;
      return brand.is_active ? (
        <Badge variant="secondary">Active</Badge>
      ) : (
        <Badge variant="outline">Inactive</Badge>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const brand = row.original;
      return <BrandActions brand={brand} />;
    },
  },
];
