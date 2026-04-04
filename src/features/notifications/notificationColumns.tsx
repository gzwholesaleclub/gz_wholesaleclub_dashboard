// features/notifications/notificationColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";
import { useDeleteNotification } from "./useNotifications";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type Notification = Tables<"notifications"> & {
  profiles?: { full_name: string | null } | null;
};

const ActionCell = ({ id }: { id: string }) => {
  const { mutate: deleteNotification, isPending } = useDeleteNotification();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  return (
    <>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsConfirmOpen(true);
        }}
        disabled={isPending}
        className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
        title="Delete Notification"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete Notification"
        description="Are you sure you want to delete this notification? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
        onConfirm={() => deleteNotification(id)}
      />
    </>
  );
};


export const NotificationColumns: ColumnDef<Notification>[] = [
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return formatDateLong(date);
    },
  },
  {
    accessorKey: "profiles.full_name",
    header: "User Name",
    cell: ({ row }) => {
      const full_name = row.original.profiles?.full_name;
      return full_name || "All Users";
    },
  },
  {
    accessorKey: "image",
    header: "Image",
    cell: ({ row }) => {
      const image = row.original.image;
      if (!image) return <span className="text-gray-400">No Image</span>;
      return (
        <img
          src={image}
          alt="Notification"
          className="w-8 h-8 rounded object-cover border border-gray-100"
        />
      );
    },
  },
  {
    accessorKey: "message",
    header: "Message",
    cell: ({ row }) => {
      const message = row.getValue("message") as string;
      const messageFr = row.original.message_fr;
      const isRead = row.original.is_read;
      return (
        <div className="flex flex-col">
          <span className={isRead ? "text-gray-600 font-medium" : "text-gray-900 font-medium"}>
            {message.length > 50 ? `${message.substring(0, 50)}...` : message}
          </span>
          {messageFr && (
            <span className="text-xs text-gray-400">
              {messageFr.length > 40 ? `${messageFr.substring(0, 40)}...` : messageFr}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "event",
    header: "Event",
    cell: ({ row }) => {
      const event = row.getValue("event") as string;
      return event.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    },
  },
  {
    accessorKey: "is_read",
    header: "Status",
    cell: ({ row }) => {
      const isRead = row.getValue("is_read") as boolean;
      return (
        <span className={`px-2 py-1 rounded-full text-xs ${isRead ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
          {isRead ? 'Read' : 'Unread'}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => <ActionCell id={row.original.id} />
  }
];
