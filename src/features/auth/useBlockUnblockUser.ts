import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

type BlockAction = "block" | "unblock";

interface BlockUserInput {
  user_id: string;
  action: BlockAction;
}

export function useBlockUnblockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user_id, action }: BlockUserInput) => {
      // 1️⃣ Get active session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;
      if (!session) throw new Error("No active session");

      // 2️⃣ Call Edge Function
      const { data, error } = await supabase.functions.invoke(
        "ban-user",
        {
          body: { user_id, action },
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (error) throw error;
      return data;
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer"] });
      queryClient.invalidateQueries({ queryKey: ["agents"] });
    },
  });
}
