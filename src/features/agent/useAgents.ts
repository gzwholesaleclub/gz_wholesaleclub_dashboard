import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { supabase } from "../../lib/supabase";
import { PAGE_SIZE } from "../../utils/constants";

// 👇 import ONLY from generated types
import type {
  Tables,
  TablesUpdate,
} from "../../types/supabase";

/* ------------------------------------------------- */
/* 🧠 TYPES (FROM SUPABASE GENERATED TYPES)          */
/* ------------------------------------------------- */
type Agent = Tables<"profiles"> & {
  pickup_locations: Tables<"pickup_locations"> | null;
};
type AgentUpdate = TablesUpdate<"profiles">;

/* ------------------------------------------------- */
/* 🟨 FETCH AGENT LIST (PAGINATION + SEARCH)      */
/* ------------------------------------------------- */
export function useAgents() {
  const [searchParams] = useSearchParams();

  const search = searchParams.get("search");
  const sort = searchParams.get("sort");
  const page = Number(searchParams.get("page") ?? 1);

  return useQuery({
    queryKey: ["agents", page, PAGE_SIZE, search, sort],
    queryFn: async (): Promise<{ data: Agent[]; totalCount: number }> => {
      let query = supabase
        .from("profiles")
        .select("*,pickup_locations!assigned_location_id(*)", { count: "exact" })
        .eq("role", "agent")
        .eq("is_deleted", false);

      // 🔍 Search
      if (search) {
        query = query.ilike("full_name", `%${search}%`);
      }

      // 🔃 Sort (example: full_name-asc)
      if (sort) {
        const [field, direction] = sort.split("-");
        query = query.order(field, {
          ascending: direction === "asc",
        });
      } else {
        // Default sort by full_name ascending
        query = query.order("full_name", { ascending: true });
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
/* 🟦 FETCH SINGLE AGENT                          */
/* ------------------------------------------------- */
export function useAgent(id?: string, options?: object) {
  return useQuery({
    queryKey: ["agent", id],
    queryFn: async (): Promise<Agent | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .eq("role", "agent")
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
    ...options,
  });
}


/* ------------------------------------------------- */
/* ✏️ UPDATE AGENT                               */
/* ------------------------------------------------- */
export function useUpdateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: AgentUpdate;
    }) => {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", id)
        .eq("role", "agent")
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["agent", id] });
      queryClient.invalidateQueries({ queryKey: ["all-agents"] });
    },
  });
}

// 🟨 FETCH ALL AGENTS
export function useAllAgents(){
  return useQuery({
    queryKey:["all-agents"],
    queryFn:async():Promise<Agent[]>=>{
      const {data,error}=await supabase.from("profiles").select("*").eq("role","agent");
      if(error) throw error;
      return data;
    },
    placeholderData:(previousData)=>previousData,
  })
}

/* ------------------------------------------------- */
/* ➕ CREATE AGENT (CALLS SUPABASE FUNCTION)       */
/* ------------------------------------------------- */
export function useCreateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (agentData: {
      email: string;
      password: string;
      location_id: string;
      full_name:string;
    }) => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) throw sessionError;
      if (!session) throw new Error("No active session");

      const { data, error } = await supabase.functions.invoke('create-agent', {
        body: agentData,
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      queryClient.invalidateQueries({ queryKey: ["all-agents"] });
    },
  });
}


