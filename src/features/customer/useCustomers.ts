import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

// 👇 import ONLY from generated types
import type {
  Tables,
  TablesUpdate,
} from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type Customer = Tables<"profiles">;
type CustomerUpdate = TablesUpdate<"profiles">;

/* ------------------------------------------------- */
/* 🟨 FETCH CUSTOMER LIST (PAGINATION + SEARCH)      */
/* ------------------------------------------------- */
export function useCustomers() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const membershipStatus = searchParams.get("status");
  const membershipType = searchParams.get("type");
  const phone = searchParams.get("phone");
  const archived = searchParams.get("archived") === "1";
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["customers", page, PAGE_SIZE, search, sort, membershipStatus, membershipType, phone, archived],
    queryFn: async (): Promise<{ data: Customer[]; totalCount: number }> => {
      let query = supabase
        .from("profiles")
        .select("*", { count: "exact" })
        .eq("role", "customer")
        .eq("is_deleted", archived)
        .order("created_at", { ascending: false });

      // 🔍 Search
      if (search) {
        query = query.ilike("full_name", `%${search}%`);
      }

      // 📋 Filter by membership status
      if (membershipStatus) {
        query = query.eq("membership_status", membershipStatus);
      }

      // 📋 Filter by membership type
      if (membershipType) {
        query = query.eq("membership_type", membershipType);
      }

      // 📱 Filter by phone verification
      if (phone) {
        query = query.eq("is_phone_verified", phone === "verified");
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
export type CustomerDetail = Customer & { default_pickup_location: { name: string } | null };

export function useCustomer(id?: string, options?: object) {
  return useQuery({
    queryKey: ["customer", id],
    queryFn: async (): Promise<CustomerDetail | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*, default_pickup_location:pickup_locations!default_pickup_location_id(name)")
        .eq("id", id)
        .eq("role", "customer")
        .single();

      if (error) throw error;
      return data as CustomerDetail | null;
    },
    enabled: !!id,
    ...options,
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
/* 🗄️ ARCHIVE / RESTORE CUSTOMER                    */
/* ------------------------------------------------- */
export function useArchiveCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, archive }: { id: string; archive: boolean }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ is_deleted: archive })
        .eq("id", id)
        .eq("role", "customer");

      if (error) throw error;
    },
    onSuccess: (_, { id, archive }) => {
      toast.success(archive ? "Customer archived" : "Customer restored");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customer", id] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update customer");
    },
  });
}
