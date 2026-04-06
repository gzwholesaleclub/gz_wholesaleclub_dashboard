import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

// 👇 import ONLY from generated types
import type {
  Tables,
  TablesUpdate,
  Database,
} from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type Order = Tables<"orders">;
type OrderUpdate = TablesUpdate<"orders">;
export type OrderDetailView = Database["public"]["Views"]["order_details"]["Row"] & {
  amount_paid_online: number | null;
  cash_balance_due: number | null;
};

export type StripePayment = Tables<"stripe_payments">;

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
        .select("*,customer:profiles!orders_user_id_fkey!inner(full_name), pickup_locations!inner(name)", { count: "exact" })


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
    queryFn: async (): Promise<OrderDetailView | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("order_details")
        .select("*")
        .eq("order_id", id)
        .single();

      if (error) throw error;

      // 🔄 Also fetch missing fields from orders table
      const { data: orderData } = await supabase
        .from("orders")
        .select("amount_paid_online, cash_balance_due")
        .eq("id", id)
        .single();

      return {
        ...data,
        amount_paid_online: orderData?.amount_paid_online ?? 0,
        cash_balance_due: orderData?.cash_balance_due ?? 0,
      };
    },
    enabled: !!id,
    ...options,
  });
}

export function useOrderStripePayments(orderId?: string) {
  return useQuery({
    queryKey: ["order_stripe_payments", orderId],
    queryFn: async (): Promise<StripePayment[]> => {
      if (!orderId) return [];

      const { data, error } = await supabase
        .from("stripe_payments")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!orderId,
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
/* ❌ CANCEL ORDER (RPC CALL)                        */
/* ------------------------------------------------- */
export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      orderId, 
    }: { 
      orderId: string; 
    }) => {
      const { data, error } = await supabase.rpc('cancel_order', {
        p_order_id: orderId
      });

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
    },
  });
}


