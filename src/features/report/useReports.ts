import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";

export interface SalesReport {
  period: string;
  order_count: number;
  subtotal: number;
  tax: number;
  revenue: number;
}

export interface ProductReport {
  product_name: string;
  category_name: string;
  quantity_sold: number;
  total_revenue: number;
}

export interface AgentReport {
  agent_name: string;
  location_name: string;
  orders_completed: number;
  revenue_handled: number;
}

export function useSalesReport(startDate: string, endDate: string, interval: string = "day") {
  return useQuery({
    queryKey: ["report-sales", startDate, endDate, interval],
    queryFn: async (): Promise<SalesReport[]> => {
      const { data, error } = await supabase.rpc("get_report_sales", {
        p_start_date: startDate,
        p_end_date: endDate,
        p_interval: interval,
      });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!startDate && !!endDate,
  });
}

export function useProductSalesReport(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ["report-products", startDate, endDate],
    queryFn: async (): Promise<ProductReport[]> => {
      const { data, error } = await supabase.rpc("get_report_product_wise", {
        p_start_date: startDate,
        p_end_date: endDate,
      });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!startDate && !!endDate,
  });
}

export function useAgentSalesReport(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ["report-agents", startDate, endDate],
    queryFn: async (): Promise<AgentReport[]> => {
      const { data, error } = await supabase.rpc("get_report_agent_wise", {
        p_start_date: startDate,
        p_end_date: endDate,
      });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!startDate && !!endDate,
  });
}
