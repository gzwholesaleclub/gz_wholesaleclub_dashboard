import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

/* ----------------------------------------
   Types
---------------------------------------- */

export interface LoginCredentials {
  email: string;
  password: string;
}

/* ----------------------------------------
   Normal User Login
---------------------------------------- */

export function useLogin() {
  return useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return data;
    },
  });
}

/* ----------------------------------------
   Admin Login (DB-authorized)
---------------------------------------- */

export function useAdminLogin() {
  return useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      // 1️⃣ Authenticate
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error("Authentication failed");

      // 2️⃣ Authorize via DB (RLS safe)
      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError || !isAdmin) {
        await supabase.auth.signOut();
        throw new Error("Access denied");
      }

      return data;
    },
  });
}

/* ----------------------------------------
   Logout (for both admin & user)
---------------------------------------- */

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    onSuccess: () => {
      // 🔥 Clear everything (auth-dependent data)
      queryClient.clear();
    },
  });
}
