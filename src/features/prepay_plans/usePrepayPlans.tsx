import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";
import type {
  Tables,
} from "../../types/supabase";

type PrepayPlan = Tables<"prepay_plans"> & {
  profiles?: { full_name: string | null } | null;
};

export function usePrepayPlans() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search");
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["prepay_plans", page, PAGE_SIZE, search, status],
    queryFn: async (): Promise<{ data: PrepayPlan[]; totalCount: number }> => {
      let query = supabase
        .from("prepay_plans")
        .select("*, profiles!inner(full_name)", { count: "exact" });

      if (search) {
        query = query.or(`profiles.full_name.ilike.%${search}%,plan_name.ilike.%${search}%`);
      }

      if (status && status !== "all") {
        query = query.eq("status", status);
      }

      query = query.order("created_at", { ascending: false });

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query.range(from, to);

      if (error) throw error;
      return { data: data ?? [], totalCount: count ?? 0 };
    },
    placeholderData: (previousData) => previousData,
  });
}
