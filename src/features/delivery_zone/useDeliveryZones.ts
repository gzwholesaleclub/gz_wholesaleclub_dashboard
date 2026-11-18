import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";

export type ZonePolygon = {
  type: "Polygon";
  coordinates: number[][][]; // [lng, lat]
};

export type DeliveryZone = {
  id: string;
  pickup_location_id: string;
  name: string;
  name_fr: string | null;
  delivery_fee: number;
  min_order_amount: number;
  free_delivery_above: number | null;
  est_minutes_min: number | null;
  est_minutes_max: number | null;
  is_active: boolean;
  geojson: ZonePolygon;
};

export type DeliveryZoneInput = {
  id?: string | null;
  location_id: string;
  name: string;
  name_fr: string | null;
  geojson: ZonePolygon;
  delivery_fee: number;
  min_order_amount: number;
  free_delivery_above: number | null;
  est_minutes_min: number | null;
  est_minutes_max: number | null;
  is_active: boolean;
};

export function useDeliveryZones(locationId?: string) {
  return useQuery({
    queryKey: ["delivery_zones", locationId],
    enabled: !!locationId,
    queryFn: async (): Promise<DeliveryZone[]> => {
      const { data, error } = await supabase.rpc("get_delivery_zones", {
        p_location_id: locationId!,
      });
      if (error) throw error;
      return (data as unknown as DeliveryZone[]) ?? [];
    },
  });
}

export function useSaveDeliveryZone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (z: DeliveryZoneInput) => {
      const { data, error } = await supabase.rpc("upsert_delivery_zone", {
        p_id: z.id ?? null,
        p_location_id: z.location_id,
        p_name: z.name,
        p_name_fr: z.name_fr,
        p_geojson: z.geojson,
        p_delivery_fee: z.delivery_fee,
        p_min_order_amount: z.min_order_amount,
        p_free_delivery_above: z.free_delivery_above,
        p_est_minutes_min: z.est_minutes_min,
        p_est_minutes_max: z.est_minutes_max,
        p_is_active: z.is_active,
      } as never);
      if (error) throw error;
      return data as unknown as string;
    },
    onSuccess: (_, z) => {
      queryClient.invalidateQueries({ queryKey: ["delivery_zones", z.location_id] });
    },
  });
}

export function useDeleteDeliveryZone(locationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("delete_delivery_zone", { p_id: id } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery_zones", locationId] });
    },
  });
}
