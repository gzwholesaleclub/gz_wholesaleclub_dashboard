import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/supabase";

type Tax = Tables<"taxes">;

export function useAllTaxes() {
  return useQuery({
    queryKey: ["all-taxes"],
    queryFn: async (): Promise<Tax[]> => {
      const { data, error } = await supabase
        .from("taxes")
        .select("*")
        .eq("is_active", true)
        .order("name", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
  });
}
