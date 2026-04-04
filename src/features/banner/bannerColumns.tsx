import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { BannerForm } from "./BannerForm";
import { useDeleteBanner } from "./useBanners";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Banner = Tables<"banners">;

function BannerActions({ banner }: { banner: Banner }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteBanner = useDeleteBanner();

  const handleDelete = () => {
    deleteBanner.mutate(banner.id);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <BannerForm id={banner.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </BannerForm>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteBanner.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Banner"
        description={`Are you sure you want to delete "${banner.title}"? This action will mark the banner as deleted and can be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const BannerColumns: ColumnDef<Banner>[] = [
  {
    id: "image",
    header: "Image",
    cell: ({ row }) => {
      const banner = row.original;
      return (
        <div className="h-10 w-16 rounded overflow-hidden bg-gray-100 border">
          <img
            src={banner.image}
            alt={banner.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      );
    },
  },
  {
    id: "title",
    header: "Title",
    cell: ({ row }) => {
      const banner = row.original;
      return (
        <div>
          <div className="font-medium">{banner.title}</div>
          <div className="text-sm text-gray-500">{banner.title_fr}</div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const banner = row.original;
      return banner.is_active ? (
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
      const banner = row.original;
      return <BannerActions banner={banner} />;
    },
  },
];
