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
type Customer = Tables<"profiles">;
type CustomerInsert = TablesInsert<"profiles">;
type CustomerUpdate = TablesUpdate<"profiles">;

/* ------------------------------------------------- */
/* 🟨 FETCH CUSTOMER LIST (PAGINATION + SEARCH)      */
/* ------------------------------------------------- */
export function useCustomers() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["customers", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Customer[]; totalCount: number }> => {
      let query = supabase
        .from("profiles")
        .select("*", { count: "exact" })
        .eq("role", "customer")
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.ilike("membership_id", `%${search}%`);
      }

      // 🔃 Sort (example: membership_id-asc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by membership_id ascending
        query = query.order("membership_id", { ascending: true });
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

/* ------------------------------------------------- */
/* 🟦 FETCH SINGLE CUSTOMER                          */
/* ------------------------------------------------- */
export function useCustomer(id?: string, options?: object) {
  return useQuery({
    queryKey: ["customer", id],
    queryFn: async (): Promise<Customer | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .eq("role", "customer")
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
    ...options,
  });
}

/* ------------------------------------------------- */
/* ➕ CREATE CUSTOMER                                */
/* ------------------------------------------------- */
export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CustomerInsert) => {
      const { data, error } = await supabase
        .from("profiles")
        .insert({ ...payload, role: "customer" })
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE CUSTOMER                               */
/* ------------------------------------------------- */
export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: CustomerUpdate;
    }) => {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", id)
        .eq("role", "customer")
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customer", id] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ SOFT DELETE CUSTOMER                          */
/* ------------------------------------------------- */
export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("profiles")
        .update({ is_deleted: true })
        .eq("id", id)
        .eq("role", "customer");

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}
