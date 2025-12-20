import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

// 👇 import ONLY from generated types
import type { Tables } from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type Referral = Tables<"referrals">;

/* ------------------------------------------------- */
/* 🟨 FETCH POINT TRANSACTION LIST (PAGINATION + SEARCH)     */
/* ------------------------------------------------- */
export function useReferrals(customerId ?:string | undefined) {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);
  

  return useQuery({
    queryKey: ["referrals", customerId, page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Referral[]; totalCount: number }> => {
      let query = supabase.from("referrals").select(
        `
      *,
      referrer:profiles!referrer_id(full_name,id),
      referee:profiles!referee_id(full_name,id)
    `,
        { count: "exact" }
      );
      
      // Filter by customer ID
      if (customerId) {
        query = query.eq("referrer_id", customerId);
      }
      
      // 🔍 Search
      if (search) {
        query = query.or(
          `referrer.full_name.ilike.%${search}%,referree.full_name.ilike.%${search}%,status.ilike.%${search}%`
        );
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
