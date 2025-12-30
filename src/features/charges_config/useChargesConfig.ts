import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";

// 👇 import ONLY from generated types
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type ChargesConfig = Tables<"charges_config">;
type ChargesConfigInsert = TablesInsert<"charges_config">;
type ChargesConfigUpdate = TablesUpdate<"charges_config">;

/* ------------------------------------------------- */
/* 🟨 FETCH CHARGES CONFIG (SINGLE RECORD)          */
/* ------------------------------------------------- */
export function useChargesConfig() {
  return useQuery({
    queryKey: ["charges_config"],
    queryFn: async (): Promise<ChargesConfig | null> => {
      const { data, error } = await supabase
        .from("charges_config")
        .select("*")
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        throw error;
      }
      
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/* ------------------------------------------------- */
/* ➕ CREATE CHARGES CONFIG                          */
/* ------------------------------------------------- */
export function useCreateChargesConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ChargesConfigInsert) => {
      const { data, error } = await supabase
        .from("charges_config")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges_config"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE CHARGES CONFIG                          */
/* ------------------------------------------------- */
export function useUpdateChargesConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: ChargesConfigUpdate;
    }) => {
      const { data, error } = await supabase
        .from("charges_config")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charges_config"] });
    },
  });
}
