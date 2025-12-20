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
type Order = Tables<"orders">;
type OrderInsert = TablesInsert<"orders">;
type OrderUpdate = TablesUpdate<"orders">;

/* ------------------------------------------------- */
/* 🟨 FETCH ORDER LIST (PAGINATION + SEARCH)      */
/* ------------------------------------------------- */
export function useOrders(customerId?: string) {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const status = searchParams.get("status");
  const pickupLocationId = searchParams.get("pickup_location_id");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["orders",customerId, page, PAGE_SIZE, search, sort, status, pickupLocationId],
    queryFn: async (): Promise<{ data: Order[]; totalCount: number }> => {
      let query = supabase
        .from("orders")
        .select("*,profiles!inner(full_name), pickup_locations!inner(name)", { count: "exact" })


      if(customerId){
        query = query.eq("user_id", customerId);
      }

      if(pickupLocationId){
        query = query.eq("pickup_location_id", pickupLocationId);
      }

      // 🔍 Search
      if (search) {
        query = query.or(`id.ilike.%${search}%,profiles.full_name.ilike.%${search}%`);
      }

      // 🔃 Filter by status
      if (status && status !== "all") {
        query = query.eq("status", status);
      }

      // 🔃 Sort (example: created_at-asc, total_amount-desc)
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
/* 🟦 FETCH SINGLE ORDER                        */
/* ------------------------------------------------- */
export function useOrder(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async (): Promise<Order | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("orders")
        .select("*,profiles!inner(full_name), pickup_locations!inner(name)")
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
/* ✏️ CREATE ORDER                              */
/* ------------------------------------------------- */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (order: OrderInsert) => {
      const { data, error } = await supabase
        .from("orders")
        .insert(order)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE ORDER                              */
/* ------------------------------------------------- */
export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: OrderUpdate;
    }) => {
      const { data, error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", id)
        .eq("is_deleted", false)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", id] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ DELETE ORDER                               */
/* ------------------------------------------------- */
export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { data, error } = await supabase
        .from("orders")
        .update({ is_deleted: true })
        .eq("id", id)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
