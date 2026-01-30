// features/products/productColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { ProductForm } from "./ProductForm";
import { useDeleteProduct } from "./useProducts";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";
import { formatUSD } from "@/utils/currency";

type Product = Tables<"products"> & {
  categories?: {
    name_en: string | null;
    name_fr: string | null;
  } | null;
  brands?: {
    name_en: string | null;
  } | null;
};

function ProductActions({ product }: { product: Product }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteProduct = useDeleteProduct();

  const handleDelete = () => {
    deleteProduct.mutate(product.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <ProductForm id={product.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </ProductForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteProduct.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Product"
        description={`Are you sure you want to delete "${product.name_en}"? This action will mark the product as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const ProductColumns: ColumnDef<Product>[] = [
    {
    accessorKey: "image_url",
    header: "Image",
    cell: ({ row }) => {
      const imageUrl = row.original.image_url;
      return (
        <img
          src={imageUrl ?? ""}
          alt=""
          className="w-12 h-12 rounded object-cover"
        />
      );
    },
  },
  {
    id: "name",
    header: "Name",
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div>
          <div className="font-medium">{product.name_en}</div>
          <div className="text-sm text-gray-500">{product.name_fr}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "categories.name_en",
    header: "Category",
    cell: ({ row }) => row.original.categories?.name_en || "-",
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => formatUSD(row.original.price),
  },
  {
    accessorKey: "quantity_label",
    header: "Qty Label",
    cell: ({ row }) => row.original.quantity_label || "-",
  },
  {
    accessorKey: "stock_quantity",
    header: "Stock",
  },
  {
    accessorKey: "brands.name_en",
    header: "Brand",
    cell: ({ row }) => row.original.brands?.name_en || "-",
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const product = row.original;
      return product.is_active ? (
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
      const product = row.original;
      
      return <ProductActions product={product} />;
    },
  },
];
