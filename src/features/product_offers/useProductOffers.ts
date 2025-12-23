import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

import type { Tables, TablesInsert, TablesUpdate } from "../../types/supabase";

type ProductOffer = Tables<"product_offers">;
type ProductOfferInsert = TablesInsert<"product_offers">;
type ProductOfferUpdate = TablesUpdate<"product_offers">;

type ProductOfferWithProduct = ProductOffer & {
  products?: Tables<"products"> | null;
};

export function useProductOffers() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["product_offers", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: ProductOfferWithProduct[]; totalCount: number }> => {
      let query = supabase
        .from("product_offers")
        .select("*,products(name_en,name_fr)", { count: "exact" })
        .eq("is_deleted", false);

      if (search) {
        query = query.or(
          `offer_type.ilike.%${search}%,products.name_en.ilike.%${search}%`
        );
      }

      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await query.range(from, to);
      if (error) throw error;

      return {
        data: (data as ProductOfferWithProduct[]) ?? [],
        totalCount: count ?? 0,
      };
    },
    placeholderData: (previousData) => previousData,
  });
}

export function useProductOffer(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["product_offer", id],
    queryFn: async (): Promise<ProductOfferWithProduct | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("product_offers")
        .select("*,products(name_en,name_fr)")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as ProductOfferWithProduct;
    },
    enabled: !!id,
    ...options,
  });
}

export function useCreateProductOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: ProductOfferInsert) => {
      const { data, error } = await supabase
        .from("product_offers")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product_offers"] });
    },
  });
}

export function useUpdateProductOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: ProductOfferUpdate;
    }) => {
      const { data, error } = await supabase
        .from("product_offers")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["product_offers"] });
      queryClient.invalidateQueries({ queryKey: ["product_offer", id] });
    },
  });
}

export function useDeleteProductOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("product_offers")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product_offers"] });
    },
  });
}

export function useAllProducts(options?: object) {
  return useQuery({
    queryKey: ["all-products"],
    queryFn: async (): Promise<Array<Pick<Tables<"products">, "id" | "name_en" | "name_fr">>> => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name_en,name_fr")
        .eq("is_deleted", false)
        .order("name_en", { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
    placeholderData: (previousData) => previousData,
    ...options,
  });
}
