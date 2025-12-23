import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

import type { Tables, TablesInsert, TablesUpdate } from "../../types/supabase";

type Banner = Tables<"banners">;
type BannerInsert = TablesInsert<"banners">;
type BannerUpdate = TablesUpdate<"banners">;

export function useBanners() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["banners", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Banner[]; totalCount: number }> => {
      let query = supabase
        .from("banners")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      if (search) {
        query = query.ilike("title", `%${search}%`);
      }

      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        query = query.order("created_at", { ascending: false });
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

export function useBanner(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["banner", id],
    queryFn: async (): Promise<Banner | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("banners")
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

export function useCreateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BannerInsert) => {
      const { data, error } = await supabase
        .from("banners")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: BannerUpdate;
    }) => {
      const { data, error } = await supabase
        .from("banners")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["banner", id] });
    },
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("banners")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}
