// features/categories/categoryColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { CategoryForm } from "./CategoryForm";
import { useDeleteCategory } from "./useCategories";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Category = Tables<"categories">;

function CategoryActions({ category }: { category: Category }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteCategory = useDeleteCategory();

  const handleDelete = () => {
    deleteCategory.mutate(category.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <CategoryForm id={category.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </CategoryForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteCategory.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Category"
        description={`Are you sure you want to delete "${category.name_en}"? This action will mark the category as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const CategoryColumns: ColumnDef<Category>[] = [
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => {
      const category = row.original;
      return (
        <div>
          <div className="font-medium">{category.name_en}</div>
          <div className="text-sm text-gray-500">{category.name_fr}</div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const category = row.original;
      return category.is_active ? (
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
      const category = row.original;
      
      return <CategoryActions category={category} />;
    },
  },
];
