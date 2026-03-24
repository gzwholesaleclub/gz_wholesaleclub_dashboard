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
type PickupLocation = Tables<"pickup_locations">;
type PickupLocationInsert = TablesInsert<"pickup_locations">;
type PickupLocationUpdate = TablesUpdate<"pickup_locations">;

/* ------------------------------------------------- */
/* 🟨 FETCH PICKUP LOCATION LIST (PAGINATION + SEARCH) */
/* ------------------------------------------------- */
export function usePickupLocations() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["pickup_locations", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: PickupLocation[]; totalCount: number }> => {
      let query = supabase
        .from("pickup_locations")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.or(`name.ilike.%${search}%,address.ilike.%${search}%`);
      }

      // 🔃 Sort (example: name-asc, created_at-desc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by name ascending
        query = query.order("name", { ascending: true });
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
/* 🟦 FETCH SINGLE PICKUP LOCATION                   */
/* ------------------------------------------------- */
export function usePickupLocation(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["pickup_location", id],
    queryFn: async (): Promise<PickupLocation | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("pickup_locations")
        .select("*")
        .eq("id", id)
        .eq("is_deleted", false)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
    ...options,
  });
}

/* ------------------------------------------------- */
/* ✏️ CREATE PICKUP LOCATION                        */
/* ------------------------------------------------- */
export function useCreatePickupLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pickupLocation: PickupLocationInsert) => {
      const { data, error } = await supabase
        .from("pickup_locations")
        .insert(pickupLocation)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pickup_locations"] });
      queryClient.invalidateQueries({ queryKey: ["all-pickup-locations"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE PICKUP LOCATION                        */
/* ------------------------------------------------- */
export function useUpdatePickupLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: PickupLocationUpdate;
    }) => {
      const { data, error } = await supabase
        .from("pickup_locations")
        .update(updates)
        .eq("id", id)
        .eq("is_deleted", false)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["pickup_locations"] });
      queryClient.invalidateQueries({ queryKey: ["pickup_location", id] });
      queryClient.invalidateQueries({ queryKey: ["all-pickup-locations"] });
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ DELETE PICKUP LOCATION                        */
/* ------------------------------------------------- */
export function useDeletePickupLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { data, error } = await supabase
        .from("pickup_locations")
        .update({ is_deleted: true })
        .eq("id", id)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pickup_locations"] });
      queryClient.invalidateQueries({ queryKey: ["all-pickup-locations"] });
    },
  });
}

// 🟨 FETCH ALL PICKUP LOCATIONS
export function useAllPickupLocations(){
  return useQuery({
    queryKey:["all-pickup-locations"],
    queryFn:async():Promise<PickupLocation[]>=>{
      const {data,error}=await supabase.from("pickup_locations").select("*").eq("is_deleted",false);
      if(error) throw error;
      return data;
    },
    placeholderData:(previousData)=>previousData,
  })
}
