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
type PointTransaction = Tables<"point_transactions">;
type PointTransactionInsert = TablesInsert<"point_transactions">;
type PointTransactionUpdate = TablesUpdate<"point_transactions">;

/* ------------------------------------------------- */
/* 🟨 FETCH POINT TRANSACTION LIST (PAGINATION + SEARCH)     */
/* ------------------------------------------------- */
export function usePointTransactions(userId?: string) {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["point_transactions", userId, page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: PointTransaction[]; totalCount: number }> => {
      let query = supabase
        .from("point_transactions")
        .select("*, profiles!user_id(email,full_name),order:orders!related_order_id(order_number)", { count: "exact" });
      
      if (userId) {
        query = query.eq("user_id", userId);
      }

      // 🔍 Search
      if (search) {
        query = query.or(`description.ilike.%${search}%,profiles.email.ilike.%${search}%,profiles.full_name.ilike.%${search}%`);
      }

      // 🔃 Sort (example: created_at-asc, amount-desc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by created_at descending
        query = query.order("created_at", { ascending: false });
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
/* 🟦 FETCH SINGLE POINT TRANSACTION                         */
/* ------------------------------------------------- */
export function usePointTransaction(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["point_transaction", id],
    queryFn: async (): Promise<PointTransaction | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("point_transactions")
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
/* ➕ CREATE POINT TRANSACTION                               */
/* ------------------------------------------------- */
export function useCreatePointTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PointTransactionInsert) => {
      const { data, error } = await supabase
        .from("point_transactions")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point_transactions"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE POINT TRANSACTION                               */
/* ------------------------------------------------- */
export function useUpdatePointTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: PointTransactionUpdate;
    }) => {
      const { data, error } = await supabase
        .from("point_transactions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["point_transactions"] });
      queryClient.invalidateQueries({ queryKey: ["point_transaction", id] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ DELETE POINT TRANSACTION                          */
/* ------------------------------------------------- */
export function useDeletePointTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("point_transactions")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["point_transactions"] });
    },
  });
}
