import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";

export type ReferralConfig = {
  id: number;
  referral_bonus_points: number;
  referee_bonus_points: number;
  updated_at: string | null;
};

export type UpdateReferralConfig = Partial<ReferralConfig>;

export function useReferralConfig() {
  const queryClient = useQueryClient();

  const { data: config, isLoading } = useQuery({
    queryKey: ["referral_config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_config")
        .select("*")
        .eq("id", 1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as ReferralConfig | null;
    },
  });

  const updateConfig = useMutation({
    mutationFn: async (updates: UpdateReferralConfig) => {
      const { data, error } = await supabase
        .from("referral_config")
        .upsert({ id: 1, ...updates })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral_config"] });
      toast.success("Referral configuration updated successfully");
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
