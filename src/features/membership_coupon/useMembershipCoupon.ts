import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { type Database } from "@/types/supabase";

export type MembershipCoupon = Database["public"]["Tables"]["membership_coupon"]["Row"];
export type MembershipCouponUpdate = Database["public"]["Tables"]["membership_coupon"]["Update"];

export function useMembershipCoupon() {
  const queryClient = useQueryClient();

  const { data: coupon, isLoading } = useQuery({
    queryKey: ["membership_coupon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("membership_coupon")
        .select("*")
        .eq("id", 1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as MembershipCoupon | null;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (updatedData: Partial<MembershipCoupon>) => {
      const { data, error } = await supabase
        .from("membership_coupon")
        .upsert({ id: 1, ...updatedData })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["membership_coupon"] });
      toast.success("Membership coupon updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update membership coupon");
    },
  });

  return {
    coupon,
    isLoading,
    updateCoupon: updateMutation.mutate,
    isUpdating: updateMutation.isPending,
  };
}
