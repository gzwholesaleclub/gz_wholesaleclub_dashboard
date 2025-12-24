import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export function useProcessWeeklyBonus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("process_weekly_prepay_bonus");
      
      if (error) {
        throw new Error(error.message);
      }
      
      return data;
    },
    onSuccess: (data) => {
      console.log("Weekly bonus processed:", data);
      queryClient.invalidateQueries({ queryKey: ["prepay_plans"] });
      queryClient.invalidateQueries({ queryKey: ["prepay_payments"] });
    },
    onError: (error) => {
      console.error("Failed to process weekly bonus:", error);
    },
  });
}
