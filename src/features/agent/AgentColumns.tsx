// features/agent/AgentColumns.tsx
import { type ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Ban, UserCheck, Key, Mail } from "lucide-react";
import { AgentForm } from "./AgentForm";
import { ResetAgentPasswordForm } from "./ResetAgentPasswordForm";
import { useBlockUnblockUser } from "@/features/auth/useBlockUnblockUser";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState } from "react";
import type { Tables } from "../../types/supabase";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";

type Agent = Tables<"profiles"> & {
  pickup_locations: Tables<"pickup_locations"> | null;
};

interface VerificationStatusCellProps {
  agent: Agent;
}

function VerificationStatusCell({ agent }: VerificationStatusCellProps) {
  const [isResending, setIsResending] = useState(false);
  const isVerified = (agent as any).is_email_verified;

  const handleResendVerification = async () => {
    if (!agent.email) return;
    
    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: agent.email,
        options: {
          emailRedirectTo: "https://admin.gzwholesaleclub.com/email-verified",
        }
      });

      if (error) throw error;
      toast.success("Verification email resent successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to resend verification email");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {isVerified ? (
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 py-0 h-5">
          Email Verified
        </Badge>
      ) : (
        <>
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 py-0 h-5">
            Not Verified
          </Badge>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 w-7 p-0"
            title="Resend Verification Email"
            onClick={handleResendVerification}
            disabled={isResending}
          >
            <Mail className={`h-4 w-4 ${isResending ? 'animate-pulse' : ''}`} />
          </Button>
        </>
      )}
    </div>
  );
}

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
    id: "verification",
    header: "Email Verification",
    cell: ({ row }) => <VerificationStatusCell agent={row.original} />,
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
