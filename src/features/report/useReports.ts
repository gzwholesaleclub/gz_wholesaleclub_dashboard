import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export interface SalesOrder {
  order_number: string;
  customer_name: string;
  customer_email: string;
  membership_id: string;
  location_name: string;
  payment_method: string;
  subtotal_amount: number;
  tax_amount: number;
  service_charge_amount: number;
  total_amount: number;
  total_points_redeemed: number;
  status: string;
  created_at: string;
  processed_by_agent: string | null;
  cash_balance_due: number;
  amount_paid_online: number;
}

export interface SalesSummary {
  total_orders: number;
  completed_count: number;
  revenue_total: number;
  tax_total: number;
  points_redeemed_total: number;
}

export interface AgentPerformance {
  agent_id: string;
  agent_name: string;
  agent_email: string;
  points_issued: number;
  total_handled: number;
  rejected_count: number;
  rejection_rate: number;
  completed_count: number;
  completion_rate: number;
  assigned_location: string;
  revenue_generated: number;
}

export interface AgentSummary {
  total_revenue: number;
  avg_completion_rate: number;
  total_agents_active: number;
  total_orders_processed: number;
}

export interface ProductPerformance {
  product_id: string;
  product_name: string;
  brand_name: string;
  category_name: string;
  quantity_label: string;
  units_sold: number;
  revenue: number;
  tax_collected: number;
  points_issued: number;
}

export interface ProductSummary {
  total_revenue: number;
  total_units_sold: number;
  total_tax_collected: number;
  total_products_count: number;
}

export interface MembershipData {
  membership_id: string;
  full_name: string;
  email: string;
  gender: string;
  city: string;
  state: string;
  location_name: string;
  membership_type: string;
  membership_status: string;
  membership_start_date: string;
  membership_end_date: string;
  total_membership_paid: number;
  total_orders: number;
  total_spent: number;
  current_points_balance: number;
  member_since: string;
}

export interface MembershipSummary {
  total_members: number;
  active_members: number;
  expired_members: number;
  cancelled_members: number;
  regular_members: number;
  silver_prepay_members: number;
  gold_prepay_members: number;
  total_membership_revenue: number;
}

export interface PointTransaction {
  transaction_id: string;
  membership_id: string;
  customer_name: string;
  customer_email: string;
  transaction_type: string;
  point: number;
  description: string;
  related_order_number: string;
  location_name: string;
  created_at: string;
}

export interface PointsSummary {
  issued_total: number;
  redeemed_total: number;
  total_transactions: number;
  breakdown: Record<string, number>;
}

export interface PaginationInfo {
  total_records: number;
  current_page: number;
  page_size: number;
  total_pages: number;
}

export interface ReportResponse<T, S> {
  data: T[];
  summary: S;
  pagination: PaginationInfo;
}

export function useSalesReport(filters: {
  date_from?: string;
  date_to?: string;
  location_id?: string;
  status?: string;
  payment_method?: string;
  page: number;
  page_size: number;
}) {
  return useQuery({
    queryKey: ["sales-report", filters],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_sales_report", {
        p_date_from: filters.date_from || null,
        p_date_to: filters.date_to || null,
        p_location_id: filters.location_id || null,
        p_status: filters.status || null,
        p_payment_method: filters.payment_method || null,
        p_page: filters.page,
        p_page_size: filters.page_size
      });
      if (error) throw error;
      return data as ReportResponse<SalesOrder, SalesSummary>;
    }
  });
}

export function useAgentSalesReport(filters: {
  date_from?: string;
  date_to?: string;
  agent_id?: string;
  location_id?: string;
  page: number;
  page_size: number;
}) {
  return useQuery({
    queryKey: ["agent-report", filters],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_agent_report", {
        p_date_from: filters.date_from || null,
        p_date_to: filters.date_to || null,
        p_agent_id: filters.agent_id || null,
        p_location_id: filters.location_id || null,
        p_page: filters.page,
        p_page_size: filters.page_size
      });
      if (error) throw error;
      return data as ReportResponse<AgentPerformance, AgentSummary>;
    }
  });
}

export function useProductSalesReport(filters: {
  date_from?: string;
  date_to?: string;
  location_id?: string;
  category_id?: string;
  brand_id?: string;
  page: number;
  page_size: number;
}) {
  return useQuery({
    queryKey: ["product-report", filters],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_product_report", {
        p_date_from: filters.date_from || null,
        p_date_to: filters.date_to || null,
        p_location_id: filters.location_id || null,
        p_category_id: filters.category_id || null,
        p_brand_id: filters.brand_id || null,
        p_page: filters.page,
        p_page_size: filters.page_size
      });
      if (error) throw error;
      return data as ReportResponse<ProductPerformance, ProductSummary>;
    }
  });
}

export function useMembershipReport(filters: {
  interval: string;
  date_from?: string;
  date_to?: string;
  location_id?: string;
  membership_type?: string;
  membership_status?: string;
  page: number;
  page_size: number;
}) {
  return useQuery({
    queryKey: ["membership-report", filters],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_membership_report", {
        p_interval: filters.interval,
        p_date_from: filters.date_from || null,
        p_date_to: filters.date_to || null,
        p_location_id: filters.location_id || null,
        p_membership_type: filters.membership_type || null,
        p_membership_status: filters.membership_status || null,
        p_page: filters.page,
        p_page_size: filters.page_size
      });
      if (error) throw error;
      return data as ReportResponse<MembershipData, MembershipSummary>;
    }
  });
}

export function usePointsLedger(filters: {
  date_from?: string;
  date_to?: string;
  location_id?: string;
  transaction_type?: string;
  page: number;
  page_size: number;
}) {
  return useQuery({
    queryKey: ["points-ledger", filters],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_points_report", {
        p_date_from: filters.date_from || null,
        p_date_to: filters.date_to || null,
        p_location_id: filters.location_id || null,
        p_transaction_type: filters.transaction_type || null,
        p_page: filters.page,
        p_page_size: filters.page_size
      });
      if (error) throw error;
      return data as ReportResponse<PointTransaction, PointsSummary>;
    }
  });
}
