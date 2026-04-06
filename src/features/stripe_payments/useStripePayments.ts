import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";
import type { Tables } from "../../types/supabase";

export type StripePayment = Tables<"stripe_payments"> & {
  profiles?: {
    full_name: string | null;
    email: string | null;
  } | null;
  order?: {
    order_number: string;
  } | null;
};

export function useStripePayments() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const status = searchParams.get("status");
  const payment_type = searchParams.get("payment_type");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["stripe_payments", page, PAGE_SIZE, search, status, payment_type],
    queryFn: async (): Promise<{ data: StripePayment[]; totalCount: number }> => {
      let query = supabase
        .from("stripe_payments")
        .select("*, profiles!user_id(full_name, email), order:orders!order_id(order_number)", { count: "exact" });

      if (status && status !== "all") {
        query = query.eq("status", status);
      }

      if (payment_type && payment_type !== "all") {
        query = query.eq("payment_type", payment_type);
      }

      if (search) {
        query = query.or(`stripe_payment_intent_id.ilike.%${search}%`);
      }

      query = query.order("created_at", { ascending: false });

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query.range(from, to);

      if (error) throw error;

      return {
        data: (data as any) ?? [],
        totalCount: count ?? 0,
      };
    },
    placeholderData: (previousData) => previousData,
  });
}
