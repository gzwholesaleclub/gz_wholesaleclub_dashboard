import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

import type { Tables, TablesInsert, TablesUpdate } from "../../types/supabase";

type Banner = Tables<"banners">;
type BannerWithProducts = Banner & {
  banner_products?: ({
    id: string;
    banner_id: string;
    product_id: string;
    created_at: string;
  } & {
    products: Pick<Tables<"products">, "id" | "name_en">;
  })[];
};
type BannerInsert = TablesInsert<"banners">;
type BannerUpdate = TablesUpdate<"banners">;

export function useBanners() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["banners", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Banner[]; totalCount: number }> => {
      let query = supabase
        .from("banners")
        .select("*", { count: "exact" })
        .eq("is_deleted", false);

      if (search) {
        query = query.ilike("title", `%${search}%`);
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
        data: data ?? [],
        totalCount: count ?? 0,
      };
    },
    placeholderData: (previousData) => previousData,
  });
}

export function useBanner(id?: string | number, options?: object) {
  return useQuery({
    queryKey: ["banner", id],
    queryFn: async (): Promise<BannerWithProducts | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("banners")
        .select(`
          *,
          banner_products(
            product_id,
            products(
              id,
              name_en,
              is_active,
              is_deleted
            )
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;

      // Filter products in JavaScript to ensure banner is returned even if no valid products exist
      if (data?.banner_products) {
        data.banner_products = (data.banner_products as any[]).filter(
          (bp) => bp.products && !bp.products.is_deleted && bp.products.is_active
        );
      }

      return data as BannerWithProducts;
    },
    enabled: !!id,
    ...options,
  });
}

export function useCreateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BannerInsert & { product_ids?: string[] }) => {
      // First create the banner
      const { data: banner, error: bannerError } = await supabase
        .from("banners")
        .insert({
          title: payload.title,
          title_fr: payload.title_fr,
          image: payload.image,
          is_active: payload.is_active,
        })
        .select()
        .single();

      if (bannerError) throw bannerError;

      // Then create banner_products relationships if product_ids are provided
      if (payload.product_ids && payload.product_ids.length > 0) {
        const bannerProducts = payload.product_ids.map((product_id) => ({
          banner_id: banner.id,
          product_id,
        }));

        const { error: productsError } = await supabase
          .from("banner_products")
          .insert(bannerProducts);

        if (productsError) throw productsError;
      }

      return banner;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string | number;
      updates: BannerUpdate & { product_ids?: string[] };
    }) => {
      // First update the banner
      const { data: banner, error: bannerError } = await supabase
        .from("banners")
        .update({
          title: updates.title,
          title_fr: updates.title_fr,
          image: updates.image,
          is_active: updates.is_active,
        })
        .eq("id", id)
        .select()
        .single();

      if (bannerError) throw bannerError;

      // Handle product relationships if product_ids is provided
      if ("product_ids" in updates) {
        // Delete existing banner_products
        const { error: deleteError } = await supabase
          .from("banner_products")
          .delete()
          .eq("banner_id", id);

        if (deleteError) throw deleteError;

        // Create new banner_products if product_ids are provided
        if (updates.product_ids && updates.product_ids.length > 0) {
          const bannerProducts = updates.product_ids.map((product_id) => ({
            banner_id: id,
            product_id,
          }));

          const { error: insertError } = await supabase
            .from("banner_products")
            .insert(bannerProducts);

          if (insertError) throw insertError;
        }
      }

      return banner;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
      queryClient.invalidateQueries({ queryKey: ["banner", id] });
    },
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string | number) => {
      const { error } = await supabase
        .from("banners")
        .update({ is_deleted: true })
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}
