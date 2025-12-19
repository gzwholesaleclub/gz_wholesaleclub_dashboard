// features/notifications/notificationColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {  Trash2, Bell, BellOff } from "lucide-react";
import { useDeleteNotification, useUpdateNotification } from "./useNotifications";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Notification = Tables<"notifications"> & {
  profiles?: { email: string | null } | null;
};

function NotificationActions({ notification }: { notification: Notification }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const deleteNotification = useDeleteNotification();
  const updateNotification = useUpdateNotification();

  const handleDelete = () => {
    deleteNotification.mutate(notification.id);
  };

  const toggleReadStatus = () => {
    updateNotification.mutate({
      id: notification.id,
      updates: { is_read: !notification.is_read }
    });
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={toggleReadStatus}
          disabled={updateNotification.isPending}
          title={notification.is_read ? "Mark as unread" : "Mark as read"}
        >
          {notification.is_read ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
        </Button>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700"
          disabled={deleteNotification.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Notification"
        description={`Are you sure you want to delete this notification? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        variant="destructive"
      />
    </>
  );
}

export const NotificationColumns: ColumnDef<Notification>[] = [
  {
    accessorKey: "created_at",
    header: "Date",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    },
  },
  {
    accessorKey: "profiles.email",
    header: "User Email",
    cell: ({ row }) => {
      const email = row.original.profiles?.email;
      return email || "N/A";
    },
  },
  {
    accessorKey: "message",
    header: "Message",
    cell: ({ row }) => {
      const message = row.getValue("message") as string;
      const isRead = row.original.is_read;
      return (
        <span className={isRead ? "text-gray-600" : "text-gray-900"}>
          {message.length > 50 ? `${message.substring(0, 50)}...` : message}
        </span>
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
        <span className={`px-2 py-1 rounded-full text-xs ${isRead ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-600'}`}>
          {isRead ? 'Read' : 'Unread'}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const notification = row.original;
      
      return <NotificationActions notification={notification} />;
    },
  },
];
