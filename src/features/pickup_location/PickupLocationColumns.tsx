// features/pickup_location/PickupLocationColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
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
    accessorKey: "registration_fee",
    header: "Registration Fee",
    cell: ({ row }) => {
      const fee = row.original.registration_fee;
      return (
        <span className="font-medium">
          ${(fee ?? 50).toFixed(2)}
        </span>
      );
    },
  },
  // {
  //   accessorKey: "agent_user_id",
  //   header: "Assigned Agent",
  //   cell: ({ row }) => {
  //     const agent = row.original.profiles;
  //     return (
  //       <span className="text-sm text-gray-600">
  //         {agent?.full_name || 'Unassigned'}
  //       </span>
  //     );
  //   },
  // },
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
