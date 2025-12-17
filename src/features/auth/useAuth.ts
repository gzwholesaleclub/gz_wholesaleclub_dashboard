import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

/* ----------------------------------------
   Types
---------------------------------------- */

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  fullName: string;
}

/* ----------------------------------------
   Login
---------------------------------------- */

export function useLogin() {
  return useMutation({
    mutationFn: async ({ email, password }: LoginCredentials) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // ⚠️ data.session may be null if email verification is required
      return data;
    },
  });
}

/* ----------------------------------------
   Register
---------------------------------------- */

export function useRegister() {
  return useMutation({
    mutationFn: async ({
      email,
      password,
      fullName,
    }: RegisterCredentials) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;

      return data;
    },
  });
}

/* ----------------------------------------
   Logout
---------------------------------------- */

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    onSuccess: () => {
      // 🔥 Clear all cached user data
      queryClient.clear();
    },
  });
}
