import { CheckCircle2 } from "lucide-react";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

const EmailVerifiedPage = () => {
  useEffect(() => {
    const clearSession = async () => {
      await supabase.auth.signOut();
      // Also clear any other local storage if needed, but signOut should handle auth
    };
    clearSession();
  }, []);

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 md:p-12 text-center border border-slate-100 flex flex-col items-center">
        {/* Animated Checkmark Container */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 bg-green-100 rounded-full scale-150 animate-pulse opacity-50" />
          <CheckCircle2 className="h-20 w-20 text-green-500 relative z-10 animate-in zoom-in duration-500" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">
          Email Verified!
        </h1>
        
        <p className="text-slate-600 mb-10 leading-relaxed max-w-[280px] mx-auto text-lg">
          Your email address has been successfully verified. You can now access all features.
        </p>


        <div className="mt-8 pt-8 border-t border-slate-50 w-full text-slate-400 text-sm">
          Welcome to GZ Wholesale Club
        </div>
      </div>
    </div>
  );
};

export default EmailVerifiedPage;
