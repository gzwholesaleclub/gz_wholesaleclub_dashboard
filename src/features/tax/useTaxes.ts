import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import type { Tables } from "../../types/supabase";
import { toast } from "sonner";
import { useSearchParams } from "react-router";
import { PAGE_SIZE } from "../../utils/constants";

export type Tax = Tables<"taxes">;

export function useTaxes() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["taxes", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Tax[]; totalCount: number }> => {
      let query = supabase
        .from("taxes")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.ilike("name", `%${search}%`);
      }

      // 🔃 Sort
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        query = query.order("name", { ascending: true });
      }

      // 📄 Pagination
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query.range(from, to);

      if (error) throw error;

      return {
        data: data ?? [],
        totalCount: count ?? 0,
      };
    },
    placeholderData: (previousData) => previousData,
  });
}

export function useTax(id?: string) {
  return useQuery({
    queryKey: ["tax", id],
    queryFn: async (): Promise<Tax | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("taxes")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateTax() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newTax: Omit<Tax, "id" | "created_at">) => {
      const { data, error } = await supabase
        .from("taxes")
        .insert([{ ...newTax, is_deleted: false }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taxes"] });
      queryClient.invalidateQueries({ queryKey: ["all-taxes"] });
      toast.success("Tax created successfully");
    },
    onError: (error) => {
      toast.error(`Failed to create tax: ${error.message}`);
    },
  });
}

export function useUpdateTax() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Tax> & { id: string }) => {
      const { data, error } = await supabase
        .from("taxes")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["taxes"] });
      queryClient.invalidateQueries({ queryKey: ["tax", data.id] });
      queryClient.invalidateQueries({ queryKey: ["all-taxes"] });
      toast.success("Tax updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update tax: ${error.message}`);
    },
  });
}

export function useDeleteTax() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("taxes")
        .update({ is_deleted: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["taxes"] });
      queryClient.invalidateQueries({ queryKey: ["all-taxes"] });
      toast.success("Tax deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete tax: ${error.message}`);
    },
  });
}


export function useAllTaxes() {
  return useQuery({
    queryKey: ["all-taxes"],
    queryFn: async (): Promise<Tax[]> => {
      const { data, error } = await supabase
        .from("taxes")
        .select("*")
        .eq("is_active", true)
        .eq("is_deleted", false)
        .order("name", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
  });
}
