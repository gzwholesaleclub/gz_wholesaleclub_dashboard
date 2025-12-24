import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/supabase";

type PrepayPlan = Tables<"prepay_plans"> & {
  profiles?: { full_name: string | null } | null;
};

export function usePrepayPlan(id?: string, options?: object) {
  return useQuery({
    queryKey: ["prepay_plan", id],
    queryFn: async (): Promise<PrepayPlan | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("prepay_plans")
        .select("*, profiles!inner(full_name)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as PrepayPlan;
    },
    enabled: !!id,
    ...options,
  });
}
