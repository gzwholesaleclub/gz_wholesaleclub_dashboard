// features/products/productColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { ProductForm } from "./ProductForm";
import type { Tables } from "../../types/supabase";

type Product = Tables<"products">;

export const ProductColumns: ColumnDef<Product>[] = [
    {
    accessorKey: "image_url",
    header: "Image",
    cell: ({ row }) => {
      const imageUrl = row.original.image_url;
      if (!imageUrl) {
        return (
          <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
            <span className="text-gray-400 text-xs">N/A</span>
          </div>
        );
      }
      return (
        <img
          src={imageUrl}
          alt={row.original.name_en}
          className="w-12 h-12 rounded object-cover"
        />
      );
    },
  },
  {
    accessorKey: "name_en",
    header: "Name (EN)",
  },
   {
    accessorKey: "name_fr",
    header: "Name (FR)",
  },
  {
    accessorKey: "categories.name_en",
    header: "Category",
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => `$${row.original.price.toFixed(2)}`,
  },
  {
    accessorKey: "stock_quantity",
    header: "Stock",
  },
  {
    accessorKey: "brand",
    header: "Brand",
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const product = row.original;
      
      return (
        <div className="flex items-center space-x-2">
          <ProductForm id={product.id}>
            <Button variant="ghost" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          </ProductForm>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => console.log("Delete product:", product.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      );
    },
  },
];
