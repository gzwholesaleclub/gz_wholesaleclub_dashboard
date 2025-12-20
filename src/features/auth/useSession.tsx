import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

type SessionData = {
  session: Session | null;
  isAdmin: boolean;
};

export function useSession() {
  const queryClient = useQueryClient();
  const isListeningRef = useRef(false); // ✅ prevents double listener setup

  const query = useQuery<SessionData>({
    queryKey: ['session'],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user)
        return { session: null, isAdmin: false };

      // ✅ Guard: only fetch admin status once per session.id
      const cacheKey = `isAdmin-${session.user.id}`;
      const cachedAdmin = queryClient.getQueryData<boolean>([cacheKey]);

      let isAdmin = cachedAdmin;
      if (isAdmin === undefined) {
        const { data, error } = await supabase.rpc('is_admin').single();
        if (error) throw error;
        isAdmin = Boolean(data);
        queryClient.setQueryData<boolean>([cacheKey], isAdmin); // cache result
      }

      return {
        session,
        isAdmin,
      };
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // ✅ Add auth listener only once
  useEffect(() => {
    if (isListeningRef.current) return;
    isListeningRef.current = true;

    const { data: subscription } = supabase.auth.onAuthStateChange((_event) => {
      // Invalidate only on real login/logout, not every event
      queryClient.invalidateQueries({ queryKey: ['session'] });
    });

    return () => {
      subscription?.subscription.unsubscribe();
      isListeningRef.current = false;
    };
  }, [queryClient]);

  return query;
}