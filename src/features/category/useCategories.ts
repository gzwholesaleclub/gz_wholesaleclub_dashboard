import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

// 👇 import ONLY from generated types
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type Category = Tables<"categories">;
type CategoryInsert = TablesInsert<"categories">;
type CategoryUpdate = TablesUpdate<"categories">;

/* ------------------------------------------------- */
/* 🟨 FETCH CATEGORY LIST (PAGINATION + SEARCH)     */
/* ------------------------------------------------- */
export function useCategories() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["categories", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Category[]; totalCount: number }> => {
      let query = supabase
        .from("categories")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.or(`name_en.ilike.%${search}%,name_fr.ilike.%${search}%`);
      }

      // 🔃 Sort (example: name_en-asc, name_fr-desc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by name_en ascending
        query = query.order("name_en", { ascending: true });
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
    placeholderData: (previousData) => previousData, // 👈 Use previous data if query is not available
  });
}

// 🟨 FETCH ALL CATEGORIES
export function useAllCategories(){
  return useQuery({
    queryKey:["all-categories"],
    queryFn:async():Promise<Category[]>=>{
      const {data,error}=await supabase.from("categories").select("*").eq("is_deleted",false);
      if(error) throw error;
      return data;
    },
    placeholderData:(previousData)=>previousData,
  })
}

/* ------------------------------------------------- */
/* 🟦 FETCH SINGLE CATEGORY                         */
/* ------------------------------------------------- */
export function useCategory(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: async (): Promise<Category | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("categories")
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

/* ------------------------------------------------- */
/* ➕ CREATE CATEGORY                               */
/* ------------------------------------------------- */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CategoryInsert) => {
      const { data, error } = await supabase
        .from("categories")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE CATEGORY                               */
/* ------------------------------------------------- */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: CategoryUpdate;
    }) => {
      const { data, error } = await supabase
        .from("categories")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["category", id] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ SOFT DELETE CATEGORY                          */
/* ------------------------------------------------- */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("categories")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["all-categories"] });
    },
  });
}