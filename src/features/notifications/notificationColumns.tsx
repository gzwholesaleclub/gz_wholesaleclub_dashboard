// features/notifications/notificationColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import type { Tables } from "../../types/supabase";
import { formatDateLong } from "@/utils/date";

type Notification = Tables<"notifications"> & {
  profiles?: { email: string | null } | null;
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
  }
];
