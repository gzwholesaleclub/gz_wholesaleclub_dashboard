import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";
import type { Tables } from "../../types/supabase";

export type WebhookLog = Tables<"webhook_logs">;

export function useWebhookLogs() {
  const [searchParams] = useSearchParams();
  const page = Number(searchParams.get("page") ?? 1);
  const search = searchParams.get("search");

  return useQuery({
    queryKey: ["webhook_logs", page, search],
    queryFn: async (): Promise<{ data: WebhookLog[]; totalCount: number }> => {
      let query = supabase
        .from("webhook_logs")
        .select("*", { count: "exact" });

      if (search) {
        query = query.or(`stripe_payment_intent_id.ilike.%${search}%,event_type.ilike.%${search}%`);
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
