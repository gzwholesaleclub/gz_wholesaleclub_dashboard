// features/agent/AgentColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { AgentForm } from "./AgentForm";
import type { Tables } from "../../types/supabase";

type Agent = Tables<"profiles"> & {
  pickup_locations: Tables<"pickup_locations"> | null;
};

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
    accessorKey: "full_name",
    header: "Agent Name",
  },
  {
    accessorKey: "assigned_location_id",
    header: "Assigned Location",
    cell: ({ row }) => {
      const location = row.original.pickup_locations;
      
      return location ? `${location.name}` : "Not assigned";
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
