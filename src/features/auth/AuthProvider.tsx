import { createContext, useContext } from "react";
import type { Session } from "@supabase/supabase-js";
import { useSession } from "./useSession";

type AuthContextType = {
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isLoading } = useSession();
  
  return (
    <AuthContext.Provider value={{ 
      session: data?.session || null, 
      loading: isLoading,
      isAdmin: data?.isAdmin || false
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
