import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";
// 👇 import ONLY from generated types
import type {
  Tables,
} from "../../types/supabase";


export type MembershipPayment = Tables<"membership_payments"> & {
  profiles?: { full_name: string | null } | null;
  stripe_payments?: {
    status: string;
    stripe_payment_intent_id: string;
  } | null;
  stripe_history?: Tables<"stripe_payments">[] | null;
};

export function useMembershipPayments(userId?: string) {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search");
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["membership_payments", page, PAGE_SIZE, search, status, userId],
    queryFn: async (): Promise<{ data: MembershipPayment[]; totalCount: number }> => {
      let queryBuilder = supabase
        .from("membership_payments")
        .select(
          `*, 
           profiles${userId ? "" : "!inner"}(full_name), 
           stripe_payments!membership_payments_payment_id_fkey(status, stripe_payment_intent_id),
           stripe_history:stripe_payments!stripe_payments_membership_payments_id_fkey(*)`,
          { count: "exact" }
        );

      if (userId) {
        queryBuilder = queryBuilder.eq("user_id", userId);
      }

      if (search && !userId) {
        queryBuilder = queryBuilder.or(
          `profiles.full_name.ilike.%${search}%,provider_payment_id.ilike.%${search}%`
        );
      }

      if (status && status !== "all") {
        queryBuilder = queryBuilder.eq("status", status);
      }

      queryBuilder = queryBuilder.order("created_at", { ascending: false });

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await queryBuilder.range(from, to);

      if (error) throw error;
      return { data: data ?? [], totalCount: count ?? 0 };
    },
    placeholderData: (previousData) => previousData,
  });
}