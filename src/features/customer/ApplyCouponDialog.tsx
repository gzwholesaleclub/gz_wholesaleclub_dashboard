import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Ticket } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ApplyCouponDialogProps {
  customerId: string;
  customerName: string | null;
}

export function ApplyCouponDialog({ customerId, customerName }: ApplyCouponDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");

  const applyCoupon = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.functions.invoke("admin-apply-membership-coupon", {
        body: { user_id: customerId, coupon_code: code.trim() },
      });
      if (!error) return;

      // Show the function's own message rather than "non-2xx status code"
      if (error instanceof FunctionsHttpError) {
        const body = await error.context.json().catch(() => null);
        if (body?.error) throw new Error(body.error);
      }
      throw error;
    },
    onSuccess: () => {
      toast.success("Coupon applied. Membership is now active.");
      setOpen(false);
      setCode("");
    },
    onError: (error) => toast.error(error.message || "Failed to apply coupon"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["customer", customerId] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["membership_payments"] });
      queryClient.invalidateQueries({ queryKey: ["membership_coupon"] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) applyCoupon.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Ticket className="h-4 w-4 mr-2" />
          Apply Coupon
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Apply membership coupon</DialogTitle>
            <DialogDescription>
              This activates a 12-month membership for {customerName || "this customer"} and
              cancels any unpaid card payment for it.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="coupon_code">Coupon code</Label>
            <Input
              id="coupon_code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="off"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!code.trim() || applyCoupon.isPending}>
              {applyCoupon.isPending ? "Applying..." : "Activate Membership"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
