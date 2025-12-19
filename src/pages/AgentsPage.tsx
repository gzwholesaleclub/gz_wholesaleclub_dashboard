import { SiteHeader } from "@/components/site-header";
import { useAgents } from "@/features/agent/useAgents";
import { AgentTable } from "@/features/agent/AgentTable";
import { AgentColumns } from "@/features/agent/AgentColumns";
import { AgentPagination } from "@/features/agent/AgentPagination";
import { AgentTableToolbar } from "@/features/agent/AgentTableToolbar";
import { CreateAgentForm } from "@/features/agent/CreateAgentForm";
import { Button } from "@/components/ui/button";
import { PAGE_SIZE } from "@/utils/constants";

const AgentsPage = () => {
  const agents = useAgents();

  return (
    <>
      <SiteHeader title="Agents" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <div className="px-4 lg:px-6">
              <div className="flex justify-between items-start">
                <AgentTableToolbar onRefetch={agents.refetch} isLoading={agents.isPending} />
                <CreateAgentForm>
                  <Button>
                    Create Agent
                  </Button>
                </CreateAgentForm>
              </div>

              <AgentTable
                columns={AgentColumns}
                data={agents.data?.data ?? []}
                isLoading={agents.isPending}
              />

              <AgentPagination
                totalCount={agents.data?.totalCount ?? 0}
                pageSize={PAGE_SIZE}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AgentsPage;
