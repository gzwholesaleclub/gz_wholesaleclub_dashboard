import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

import type { Tables, TablesInsert, TablesUpdate } from "../../types/supabase";

type Brand = Tables<"brands">;
type BrandInsert = TablesInsert<"brands">;
type BrandUpdate = TablesUpdate<"brands">;

export function useBrands() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["brands", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Brand[]; totalCount: number }> => {
      let query = supabase
        .from("brands")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      if (search) {
        query = query.or(`name_en.ilike.%${search}%,name_fr.ilike.%${search}%`);
      }

      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        query = query.order("name_en", { ascending: true });
      }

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

export function useBrand(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["brand", id],
    queryFn: async (): Promise<Brand | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
    ...options,
  });
}

export function useAllBrands() {
  return useQuery({
    queryKey: ["all-brands"],
    queryFn: async (): Promise<Brand[]> => {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .eq("is_deleted", false)
        .order("name_en", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BrandInsert) => {
      const { data, error } = await supabase
        .from("brands")
        .insert(payload)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({ queryKey: ["all-brands"] });
    },
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: BrandUpdate;
    }) => {
      const { data, error } = await supabase
        .from("brands")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({ queryKey: ["brand", id] });
      queryClient.invalidateQueries({ queryKey: ["all-brands"] });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("brands")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({ queryKey: ["all-brands"] });
    },
  });
}
