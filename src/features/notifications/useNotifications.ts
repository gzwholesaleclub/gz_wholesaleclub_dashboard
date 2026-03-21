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
type Notification = Tables<"notifications">;
type NotificationInsert = TablesInsert<"notifications">;
type NotificationUpdate = TablesUpdate<"notifications">;

/* ------------------------------------------------- */
/* 🟨 FETCH NOTIFICATION LIST (PAGINATION + SEARCH)     */
/* ------------------------------------------------- */
export function useNotifications() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["notifications", page, PAGE_SIZE, search, sort, status],
    queryFn: async (): Promise<{ data: Notification[]; totalCount: number }> => {
      let query = supabase
        .from("notifications")
        .select("*, profiles!notifications_user_id_fkey(full_name)", { count: "exact" });

      // 🔍 Search
      if (search) {
        query = query.or(`message.ilike.%${search}%,profiles.full_name.ilike.%${search}%,event.ilike.%${search}%`);
      }

      // 📋 Filter by status
      if (status === "read") {
        query = query.eq("is_read", true);
      } else if (status === "unread") {
        query = query.eq("is_read", false);
      }

      // Filter out deleted notifications
      query = query.eq("is_deleted", false);

      // 🔃 Sort (example: created_at-desc)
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
/* 🟦 FETCH SINGLE NOTIFICATION                         */
/* ------------------------------------------------- */
export function useNotification(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["notification", id],
    queryFn: async (): Promise<Notification | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("notifications")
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
/* ➕ CREATE NOTIFICATION                               */
/* ------------------------------------------------- */
export function useCreateNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: NotificationInsert) => {
      const { data, error } = await supabase
        .from("notifications")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE NOTIFICATION                               */
/* ------------------------------------------------- */
export function useUpdateNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: NotificationUpdate;
    }) => {
      const { data, error } = await supabase
        .from("notifications")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notification", id] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ DELETE NOTIFICATION                          */
/* ------------------------------------------------- */
export function useDeleteNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("notifications")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
