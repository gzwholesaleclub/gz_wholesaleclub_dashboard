import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";

// Temporary local types until supabase types are regenerated
export type MembershipConfig = {
  id: number;
  membership_fee: number;
  updated_at: string | null;
};

export type UpdateMembershipConfig = Partial<MembershipConfig>;

export function useMembershipConfig() {
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ["membership_config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("membership_config")
        .select("*")
        .eq("id", 1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as MembershipConfig | null;
    },
  });

  const updateConfig = useMutation({
    mutationFn: async (updates: UpdateMembershipConfig) => {
      const { data, error } = await supabase
        .from("membership_config")
        .upsert({ id: 1, ...updates })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["membership_config"] });
      toast.success("Membership configuration updated successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update configuration");
    },
  });

  return {
    config,
    isLoading,
    updateConfig,
  };
}
