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
type Product = Tables<"products">;
type ProductWithRelations = Product & {
  categories?: {
    name_en: string | null;
    name_fr: string | null;
  } | null;
  brands?: {
    name_en: string | null;
  } | null;
};
type ProductInsert = TablesInsert<"products">;
type ProductUpdate = TablesUpdate<"products">;
export type ProductWithInventory = Product & {
  product_inventory: (Tables<"product_inventory"> & { pickup_locations: { name: string } })[];
};

/* ------------------------------------------------- */
/* 🟨 FETCH PRODUCT LIST (PAGINATION + SEARCH)      */
/* ------------------------------------------------- */
export function useProducts() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["products", page, PAGE_SIZE, search, category, sort],
    queryFn: async (): Promise<{ data: ProductWithRelations[]; totalCount: number }> => {
      let query = supabase
        .from("products")
        .select("*,categories(name_en,name_fr),brands(name_en)", { count: "exact" })
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.ilike("name_en", `%${search}%`);
      }

      // 🏷️ Category Filter
      if (category) {
        query = query.eq("category_id", category);
      }

      // 🔃 Sort (example: price-asc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by name A-Z
        query = query.order("name_en", { ascending: true });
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
/* 🟦 FETCH SINGLE PRODUCT                          */
/* ------------------------------------------------- */
export function useProduct(id?: string,options?: object) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async (): Promise<Product | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("products")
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
/* 🟦 FETCH PRODUCT WITH INVENTORY (FOR FORM)      */
/* ------------------------------------------------- */
export function useProductWithInventory(id?: string,options?: object) {
  return useQuery({
    queryKey: ["product-with-inventory", id],
    queryFn: async (): Promise<ProductWithInventory | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("products")
        .select("*, product_inventory(*, pickup_locations(name))")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as any;
    },
    enabled: !!id,
    ...options
  });
}

/* ------------------------------------------------- */
/* ➕ CREATE PRODUCT                                */
/* ------------------------------------------------- */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProductInsert) => {
      const { data, error } = await supabase
        .from("products")
        .insert(payload)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
    },
  });
}

/* ------------------------------------------------- */
/* ✏️ UPDATE PRODUCT                               */
/* ------------------------------------------------- */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: ProductUpdate;
    }) => {
      const { data, error } = await supabase
        .from("products")
        .update(updates)
        .eq("id", id)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product", id] });
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
    },
  });
}

/* ------------------------------------------------- */
/* 🔃 UPSERT PRODUCT WITH INVENTORY (RPC)           */
/* ------------------------------------------------- */
export function useUpsertProductWithInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      p_id?: string;
      p_name_en: string;
      p_name_fr: string;
      p_brand_id: string;
      p_category_id: string;
      p_price: number;
      p_quantity_label?: string;
      p_points_earned?: number;
      p_image_url: string;
      p_tax_id?: string | null;
      p_is_active: boolean;
      p_inventory: { pickup_location_id: string; stock_quantity: number }[];
    }) => {
      const { data, error } = await supabase.rpc("upsert_product_with_inventory", payload);

      if (error) throw error;
      return data;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: ["product", id] });
        queryClient.invalidateQueries({ queryKey: ["product-with-inventory", id] });
      }
    },
  });
}

/* ------------------------------------------------- */
/* 🗑️ SOFT DELETE PRODUCT                          */
/* ------------------------------------------------- */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("products")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
    },
  });
}

/* ------------------------------------------------- */
/* 🟦 FETCH ALL PRODUCTS (FOR DROPDOWNS)            */
/* ------------------------------------------------- */
export function useAllProducts(search?: string) {
  return useQuery({
    queryKey: ["all-products", search],
    queryFn: async (): Promise<ProductWithRelations[]> => {
      let query = supabase
        .from("products")
        .select("*,categories(name_en,name_fr),brands(name_en)")
        .eq("is_deleted", false)
        .order("name_en", { ascending: true })

      // 🔍 Search
      if (search) {
        query = query.ilike("name_en", `%${search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data ?? [];
    },
    placeholderData: (previousData) => previousData,
  });
}
