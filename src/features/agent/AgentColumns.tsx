// features/agent/AgentColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Ban, UserCheck, Key } from "lucide-react";
import { AgentForm } from "./AgentForm";
import { ResetAgentPasswordForm } from "./ResetAgentPasswordForm";
import { useBlockUnblockUser } from "@/features/auth/useBlockUnblockUser";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";

type Agent = Tables<"profiles"> & {
  pickup_locations: Tables<"pickup_locations"> | null;
};

function AgentActions({ agent }: { agent: Agent }) {
  const blockUnblockUser = useBlockUnblockUser();
  const [showBlockDialog, setShowBlockDialog] = useState(false);

  const handleToggleBlock = () => {
    blockUnblockUser.mutate({
      user_id: agent.id,
      action: (agent as any).blocked ? 'unblock' : 'block'
    });
  };

  const handleConfirmBlock = () => {
    handleToggleBlock();
    setShowBlockDialog(false);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <AgentForm id={agent.id}>
          <Button variant="ghost" size="sm" title="Edit Agent">
            <Edit className="h-4 w-4" />
          </Button>
        </AgentForm>
        <ResetAgentPasswordForm agentId={agent.id} agentName={agent.full_name || undefined}>
          <Button variant="ghost" size="sm" title="Reset Password">
            <Key className="h-4 w-4" />
          </Button>
        </ResetAgentPasswordForm>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setShowBlockDialog(true)} 
          disabled={blockUnblockUser.isPending}
          className={(agent as any).blocked ? "bg-green-100 text-green-800 hover:bg-green-200" : "bg-red-100 text-red-800 hover:bg-red-200"}
        >
          {(agent as any).blocked ? (
            <UserCheck className="h-4 w-4 mr-1" />
          ) : (
            <Ban className="h-4 w-4 mr-1" />
          )}
          {blockUnblockUser.isPending 
            ? ((agent as any).blocked ? 'Unblocking...' : 'Blocking...') 
            : ((agent as any).blocked ? 'Unblock' : 'Block')
          }
        </Button>
      </div>
      
      <ConfirmDialog
        open={showBlockDialog}
        onOpenChange={setShowBlockDialog}
        title={(agent as any).blocked ? "Unblock Agent" : "Block Agent"}
        description={`Are you sure you want to ${(agent as any).blocked ? "unblock" : "block"} "${agent.full_name}"? ${(agent as any).blocked ? "This will restore their access to the application." : "This will prevent them from accessing the application."}`}
        confirmText={(agent as any).blocked ? "Unblock" : "Block"}
        cancelText="Cancel"
        onConfirm={handleConfirmBlock}
        variant={(agent as any).blocked ? "default" : "destructive"}
      />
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
    accessorKey: "email",
    header: "Agent Email",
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
