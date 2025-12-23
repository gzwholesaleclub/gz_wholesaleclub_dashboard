import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";
import { ProductOfferForm } from "./ProductOfferForm";
import { useDeleteProductOffer } from "./useProductOffers";
import { formatDateLong } from "@/utils/date";

type ProductOffer = Tables<"product_offers"> & {
  products?: Tables<"products"> | null;
};

function ProductOfferActions({ offer }: { offer: ProductOffer }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteOffer = useDeleteProductOffer();

  const handleDelete = () => {
    deleteOffer.mutate(offer.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <ProductOfferForm id={offer.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </ProductOfferForm>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteOffer.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Offer"
        description={`Are you sure you want to delete this offer? This action will mark it as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const ProductOfferColumns: ColumnDef<ProductOffer>[] = [
  {
    id: "product",
    header: "Product",
    cell: ({ row }) => {
      const offer = row.original;
      return (
        <div>
          <div className="font-medium">{offer.products?.name_en ?? offer.product_id}</div>
          {offer.products?.name_fr ? (
            <div className="text-sm text-gray-500">{offer.products.name_fr}</div>
          ) : null}
        </div>
      );
    },
  },
  {
    id: "offer",
    header: "Offer",
    cell: ({ row }) => {
      const offer = row.original;
      const suffix = offer.offer_type === "percentage" ? "%" : "";
      return (
        <div>
          <div className="font-medium">
            {offer.offer_type} {offer.offer_value}{suffix}
          </div>
          <div className="text-sm text-gray-500">
            {offer.start_date ? formatDateLong(offer.start_date) : "-"} → {offer.end_date ? formatDateLong(offer.end_date) : "-"}
          </div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const offer = row.original;
      return offer.is_active ? (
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
      const offer = row.original;
      return <ProductOfferActions offer={offer} />;
    },
  },
];
