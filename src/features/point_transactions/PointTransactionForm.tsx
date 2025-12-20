import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreatePointTransaction, useUpdatePointTransaction, usePointTransaction } from "./usePointTransactions";
import { FieldLabel } from "@/components/ui/field";
import type { Database } from "../../types/supabase";

const pointTransactionFormSchema = z.object({
  user_id: z.string().uuid("Invalid user ID format"),
  amount: z.number().int("Amount must be an integer").min(1, "Amount must be at least 1"),
  transaction_type: z.enum(["purchase_earned", "weekly_bonus", "referral_bonus", "redeemed_for_purchase", "refund"]),
  related_order_id: z.string().uuid("Invalid order ID format").optional().or(z.literal("")),
  description: z.string().min(1, "Description is required").max(500, "Description must be 500 characters or less"),
});

type PointTransactionFormData = z.infer<typeof pointTransactionFormSchema>;

interface PointTransactionFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function PointTransactionForm({ id, children }: PointTransactionFormProps) {
  const [open, setOpen] = useState(false);
  const createPointTransaction = useCreatePointTransaction();
  const updatePointTransaction = useUpdatePointTransaction();
  const { data: pointTransaction } = usePointTransaction(id, { enabled: !!id && open });

  const form = useForm<PointTransactionFormData>({
    resolver: zodResolver(pointTransactionFormSchema),
    defaultValues: {
      user_id: "",
      amount: 0,
      transaction_type: "purchase_earned",
      related_order_id: "",
      description: "",
    },
  });

  // Reset form when pointTransaction data loads
  useEffect(() => {
    if (pointTransaction && !form.formState.isDirty) {
      form.reset({
        user_id: pointTransaction.user_id || "",
        amount: pointTransaction.amount || 0,
        transaction_type: pointTransaction.transaction_type || "purchase_earned",
        related_order_id: pointTransaction.related_order_id || "",
        description: pointTransaction.description || "",
      });
    }
  }, [pointTransaction, form]);

  const onSubmit = (data: PointTransactionFormData) => {
    const payload = {
      ...data,
      related_order_id: data.related_order_id || null,
    };

    if (id) {
      updatePointTransaction.mutate({
        id,
        updates: payload,
      });
    } else {
      createPointTransaction.mutate(payload);
    }
    setOpen(false);
    form.reset();
  };

  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {id ? "Edit Point Transaction" : "Create New Point Transaction"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="user_id">User ID</FieldLabel>
            <Input
              id="user_id"
              {...form.register("user_id")}
              placeholder="Enter user UUID"
            />
            {form.formState.errors.user_id && (
              <p className="text-sm text-red-600">
                {form.formState.errors.user_id.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="amount">Amount</FieldLabel>
            <Input
              id="amount"
              type="number"
              {...form.register("amount", { valueAsNumber: true })}
              placeholder="Enter point amount"
            />
            {form.formState.errors.amount && (
              <p className="text-sm text-red-600">
                {form.formState.errors.amount.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="transaction_type">Transaction Type</FieldLabel>
            <Select
              value={form.watch("transaction_type")}
              onValueChange={(value) => form.setValue("transaction_type", value as Database["public"]["Enums"]["point_transaction_type"])}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select transaction type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase_earned">Purchase Earned</SelectItem>
                <SelectItem value="weekly_bonus">Weekly Bonus</SelectItem>
                <SelectItem value="referral_bonus">Referral Bonus</SelectItem>
                <SelectItem value="redeemed_for_purchase">Redeemed for Purchase</SelectItem>
                <SelectItem value="refund">Refund</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.transaction_type && (
              <p className="text-sm text-red-600">
                {form.formState.errors.transaction_type.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="related_order_id">Related Order ID (Optional)</FieldLabel>
            <Input
              id="related_order_id"
              {...form.register("related_order_id")}
              placeholder="Enter related order UUID"
            />
            {form.formState.errors.related_order_id && (
              <p className="text-sm text-red-600">
                {form.formState.errors.related_order_id.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <textarea
              id="description"
              {...form.register("description")}
              placeholder="Enter transaction description"
              rows={3}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-600">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createPointTransaction.isPending || updatePointTransaction.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createPointTransaction.isPending || updatePointTransaction.isPending}
            >
              {createPointTransaction.isPending || updatePointTransaction.isPending
                ? "Saving..."
                : id
                ? "Update Transaction"
                : "Create Transaction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
