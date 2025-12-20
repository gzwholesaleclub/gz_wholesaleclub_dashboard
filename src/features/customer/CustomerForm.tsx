import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useUpdateCustomer, useCustomer } from "./useCustomers";
import { FieldLabel } from "@/components/ui/field";


const customerFormSchema = z.object({
  membership_status: z.enum(["pending_payment", "active", "expired", "cancelled"]).optional().nullable(),
  membership_type: z.enum(["none", "regular", "silver_prepay", "gold_prepay"]).optional().nullable(),
  total_points: z
    .number()
    .min(0, "Points must be at least 0")
    .nullable()
    .optional(),
  preferred_language: z.enum(["en", "fr"]).optional().nullable(),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

interface CustomerFormProps {
  id: string;
  children: React.ReactNode;
}

export function CustomerForm({ id, children }: CustomerFormProps) {
  const [open, setOpen] = useState(false);
  const updateCustomer = useUpdateCustomer();
  const { data: customer } = useCustomer(id, { enabled: !!id && open });

  const defaultValues = {
    membership_status: "active" as const,
    membership_type: "none" as const,
    total_points: 0,
    preferred_language: "en" as const,
  };

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues,
  });


  const onSubmit = (data: CustomerFormData) => {
    updateCustomer.mutate(
      { id, updates: data },
      {
        onSuccess: () => {
          setOpen(false);
          form.reset();
        },
      }
    );
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      form.reset();
    }
  };

  // Reset form when customer data is loaded
  useEffect(() => {
    if (customer) {
      form.reset({
        membership_status: customer.membership_status || null,
        membership_type: customer.membership_type || null,
        total_points: customer.total_points || 0,
        preferred_language: customer.preferred_language || null,
      });
    }
  }, [customer, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Customer</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

          <div>
            <FieldLabel htmlFor="membership_status">Membership Status</FieldLabel>
            <Select
              value={form.watch("membership_status") || ""}
              onValueChange={(value: string) =>
                form.setValue("membership_status", value as "pending_payment" | "active" | "expired" | "cancelled")
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending_payment">Pending Payment</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <FieldLabel htmlFor="membership_type">Membership Type</FieldLabel>
            <Select
              value={form.watch("membership_type") || ""}
              onValueChange={(value: string) =>
                form.setValue("membership_type", value as "none" | "regular" | "silver_prepay" | "gold_prepay")
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="regular">Regular</SelectItem>
                <SelectItem value="silver_prepay">Silver Prepay</SelectItem>
                <SelectItem value="gold_prepay">Gold Prepay</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <FieldLabel htmlFor="total_points">Points</FieldLabel>
            <Input
              type="number"
              {...form.register("total_points", { valueAsNumber: true })}
              placeholder="Enter points"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.total_points && (
              <p className="text-sm text-red-600">
                {form.formState.errors.total_points.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="preferred_language">Preferred Language</FieldLabel>
            <Select
              value={form.watch("preferred_language") || ""}
              onValueChange={(value: string) =>
                form.setValue("preferred_language", value as "en" | "fr")
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">French</SelectItem>
              </SelectContent>
            </Select>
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
              {form.formState.isSubmitting ? "Saving..." : "Update"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
