import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";

export function useDashboardInsights() {
  return useQuery({
    queryKey: ["dashboard-insights"],
    queryFn: async () => {
      const { data, error } = await supabase
        .rpc('get_admin_dashboard_insights');
      
      console.log(data);
      
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchInterval: 1000 * 60 * 10, // 10 minutes
  });
}
