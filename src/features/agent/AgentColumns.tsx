// features/agent/AgentColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { AgentForm } from "./AgentForm";
import type { Tables } from "../../types/supabase";

type Agent = Tables<"profiles">;

function AgentActions({ agent }: { agent: Agent }) {

  return (
    <>
      <div className="flex items-center space-x-2">
        <AgentForm id={agent.id}>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        </AgentForm>
      </div>
    </>
  );
}

export const AgentColumns: ColumnDef<Agent>[] = [
  {
    accessorKey: "membership_id",
    header: "Agent ID",
  },
  {
    accessorKey: "membership_status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.membership_status;
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          status === 'active' ? 'bg-green-100 text-green-800' :
          status === 'expired' ? 'bg-red-100 text-red-800' :
          status === 'pending_payment' ? 'bg-yellow-100 text-yellow-800' :
          status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {status === 'pending_payment' ? 'Pending Payment' :
           status === 'active' ? 'Active' :
           status === 'expired' ? 'Expired' :
           status === 'cancelled' ? 'Cancelled' :
           'Unknown'}
        </span>
      );
    },
  },
  {
    accessorKey: "membership_type",
    header: "Agent Type",
    cell: ({ row }) => {
      const type = row.original.membership_type;
      return (
        <span className="capitalize">
          {type === 'none' ? 'None' :
           type === 'regular' ? 'Regular' :
           type === 'silver_prepay' ? 'Silver Prepay' :
           type === 'gold_prepay' ? 'Gold Prepay' :
           'None'}
        </span>
      );
    },
  },
  {
    accessorKey: "total_points",
    header: "Points",
    cell: ({ row }) => row.original.total_points || 0,
  },
  {
    accessorKey: "preferred_language",
    header: "Language",
    cell: ({ row }) => {
      const language = row.original.preferred_language;
      return (
        <span className="capitalize">
          {language || 'English'}
        </span>
      );
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const agent = row.original;
      
      return <AgentActions agent={agent} />;
    },
  },
];
