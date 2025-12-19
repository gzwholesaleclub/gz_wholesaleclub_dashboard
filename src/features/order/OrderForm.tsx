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
import { useCreateOrder, useUpdateOrder, useOrder } from "./useOrders";
import { FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const orderFormSchema = z.object({
  user_id: z.string().uuid().optional(),
  pickup_location_id: z.string().uuid().optional(),
  status: z.enum(["pending", "confirmed_by_agent", "completed", "cancelled"]).optional(),
  payment_method: z.enum(["points", "cash_at_pickup", "card"]).optional(),
  total_amount: z.number().min(0, "Amount must be at least 0").optional(),
  total_points_redeemed: z.number().min(0, "Points must be at least 0").optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

interface OrderFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function OrderForm({ id, children }: OrderFormProps) {
  const [open, setOpen] = useState(false);
  const createOrder = useCreateOrder();
  const updateOrder = useUpdateOrder();
  const { data: order } = useOrder(id);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      user_id: "",
      pickup_location_id: "",
      status: "pending",
      payment_method: "points",
      total_amount: 0,
      total_points_redeemed: 0,
    },
  });

  const onSubmit = (data: OrderFormData) => {
    if (id) {
      updateOrder.mutate(
        { id: id.toString(), updates: data },
        {
          onSuccess: () => {
            setOpen(false);
            form.reset();
          },
        }
      );
    } else {
      createOrder.mutate(data, {
        onSuccess: () => {
          setOpen(false);
          form.reset();
        },
      });
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      form.reset();
    }
  };

  // Reset form when order data loads
  useEffect(() => {
    if (order) {
      form.reset({
        user_id: order.user_id || "",
        pickup_location_id: order.pickup_location_id || "",
        status: order.status || "pending",
        payment_method: order.payment_method || "points",
        total_amount: order.total_amount || 0,
        total_points_redeemed: order.total_points_redeemed || 0,
      });
    }
  }, [order, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Order" : "Add Order"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="user_id">Customer</FieldLabel>
            <Input
              {...form.register("user_id")}
              placeholder="Select customer"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.user_id && (
              <p className="text-sm text-red-600">
                {form.formState.errors.user_id.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="pickup_location_id">Pickup Location</FieldLabel>
            <Input
              {...form.register("pickup_location_id")}
              placeholder="Select pickup location"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.pickup_location_id && (
              <p className="text-sm text-red-600">
                {form.formState.errors.pickup_location_id.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="status">Status</FieldLabel>
            <Select
              value={form.watch("status") || "pending"}
              onValueChange={(value) => form.setValue("status", value as any)}
              disabled={form.formState.isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed_by_agent">Confirmed by Agent</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.status && (
              <p className="text-sm text-red-600">
                {form.formState.errors.status.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="payment_method">Payment Method</FieldLabel>
            <Select
              value={form.watch("payment_method") || "points"}
              onValueChange={(value) => form.setValue("payment_method", value as any)}
              disabled={form.formState.isSubmitting}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="points">Points</SelectItem>
                <SelectItem value="cash_at_pickup">Cash at Pickup</SelectItem>
                <SelectItem value="card">Card</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.payment_method && (
              <p className="text-sm text-red-600">
                {form.formState.errors.payment_method.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="total_amount">Total Amount</FieldLabel>
            <Input
              type="number"
              step="0.01"
              {...form.register("total_amount")}
              placeholder="Enter total amount"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.total_amount && (
              <p className="text-sm text-red-600">
                {form.formState.errors.total_amount.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="total_points_redeemed">Points Redeemed</FieldLabel>
            <Input
              type="number"
              {...form.register("total_points_redeemed")}
              placeholder="Enter points redeemed"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.total_points_redeemed && (
              <p className="text-sm text-red-600">
                {form.formState.errors.total_points_redeemed.message}
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={form.formState.isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? "Saving..." : id ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
