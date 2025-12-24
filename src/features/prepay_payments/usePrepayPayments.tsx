import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";
import type { Tables } from "../../types/supabase";

type PrepayPayment = Tables<"prepay_payments"> & {
  prepay_plans?: (Tables<"prepay_plans"> & {
    profiles?: { full_name: string | null } | null;
  }) | null;
};

export function usePrepayPayments(prepayPlanId?: string) {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search");
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["prepay_payments", prepayPlanId, page, PAGE_SIZE, search, status],
    queryFn: async (): Promise<{ data: PrepayPayment[]; totalCount: number }> => {
      if (!prepayPlanId) return { data: [], totalCount: 0 };

      let query = supabase
        .from("prepay_payments")
        .select(
          "*, prepay_plans!inner(*, profiles!inner(full_name))",
          { count: "exact" }
        )
        .eq("prepay_plan_id", prepayPlanId);

      if (search) {
        query = query.or(
          `provider_reference.ilike.%${search}%,payment_provider.ilike.%${search}%`
        );
      }

      if (status && status !== "all") {
        query = query.eq("status", status);
      }

      query = query.order("deposit_date", { ascending: false });

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query.range(from, to);
      if (error) throw error;

      return { data: (data as PrepayPayment[]) ?? [], totalCount: count ?? 0 };
    },
    placeholderData: (previousData) => previousData,
    enabled: !!prepayPlanId,
  });
}
