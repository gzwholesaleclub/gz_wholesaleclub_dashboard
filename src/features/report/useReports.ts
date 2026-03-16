import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";

export interface SalesReport {
  period: string;
  total_orders: number;
  total_sales: number;
}

export interface ProductReport {
  product_id: string;
  product_name: string;
  total_quantity: number;
  total_revenue: number;
}

export interface AgentReport {
  agent_id: string;
  agent_name: string;
  total_orders: number;
  total_sales: number;
}

export function useSalesReport(startDate: string, endDate: string, interval: string = "day") {
  return useQuery({
    queryKey: ["report-sales", startDate, endDate, interval],
    queryFn: async (): Promise<SalesReport[]> => {
      const { data, error } = await supabase.rpc("get_sales_report", {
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
      const { data, error } = await supabase.rpc("get_product_sales_report", {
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
      const { data, error } = await supabase.rpc("get_agent_sales_report", {
        p_start_date: startDate,
        p_end_date: endDate,
      });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!startDate && !!endDate,
  });
}
