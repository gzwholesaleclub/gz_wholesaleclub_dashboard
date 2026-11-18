import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Map } from "lucide-react";
import { Link } from "react-router";
import { PickupLocationForm } from "./PickupLocationForm";
import { useDeletePickupLocation } from "./usePickupLocations";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";

type PickupLocation = Tables<"pickup_locations">;
type PickupLocationWithProfile = PickupLocation & {
  profiles?: {
    id: string;
    full_name: string | null;
  } | null;
};

function PickupLocationActions({ pickupLocation }: { pickupLocation: PickupLocation }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deletePickupLocation = useDeletePickupLocation();

  const handleDelete = () => {
    deletePickupLocation.mutate(pickupLocation.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        {pickupLocation.delivery_enabled && (
          <Button variant="ghost" size="sm" asChild title="Delivery zones">
            <Link to={`/dashboard/pickup-locations/${pickupLocation.id}/delivery-zones`}>
              <Map className="h-4 w-4" />
            </Link>
          </Button>
        )}
        <PickupLocationForm id={pickupLocation.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </PickupLocationForm>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deletePickupLocation.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Pickup Location"
        description={`Are you sure you want to delete "${pickupLocation.name}"? This action will mark the pickup location as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const PickupLocationColumns: ColumnDef<PickupLocationWithProfile>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const location = row.original;
      return (
        <div>
          <div className="font-medium">{location.name}</div>
          <div className="text-sm text-gray-500">{location.name_fr}</div>
        </div>
      );
    },
  },
  {
    accessorKey: "address",
    header: "Address",
    cell: ({ row }) => {
      const location = row.original;
      return (
        <div>
          <div className="text-sm">{location.address}</div>
          <div className="text-xs text-gray-400">{location.address_fr}</div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const pickupLocation = row.original;
      return pickupLocation.is_deleted ? (
        <Badge variant="destructive">Deleted</Badge>
      ) : pickupLocation.is_active !== false ? (
        <Badge variant="secondary">Active</Badge>
      ) : (
        <Badge variant="outline">Inactive</Badge>
      );
    },
  },
  {
    id: "fulfilment",
    header: "Fulfilment",
    cell: ({ row }) => (
      <div className="flex gap-1">
        {row.original.pickup_enabled && <Badge variant="outline">Pickup</Badge>}
        {row.original.delivery_enabled && <Badge variant="outline">Delivery</Badge>}
      </div>
    ),
  },
  {
    accessorKey: "allowed_payment_methods",
    header: "Payment Methods",
    cell: ({ row }) => {
      const methods = row.original.allowed_payment_methods;
      if (!methods || methods.length === 0) return <span className="text-gray-400">None</span>;
      
      const methodLabels: Record<string, string> = {
        cash_at_pickup: "Cash",
        card: "Card",
        points: "Points",
      };

      return (
        <div className="flex flex-wrap gap-1">
          {methods.map((method) => (
            <Badge key={method} variant="outline" className="text-[10px] px-1 py-0 capitalize">
              {methodLabels[method] || method.replace(/_/g, " ")}
            </Badge>
          ))}
        </div>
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
      const pickupLocation = row.original;
      
      return <PickupLocationActions pickupLocation={pickupLocation} />;
    },
  },
];
