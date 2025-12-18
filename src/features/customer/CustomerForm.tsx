import { useState } from "react";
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
import { useCreateCustomer, useUpdateCustomer, useCustomer } from "./useCustomers";
import type { TablesInsert } from "../../types/supabase";
import { FieldLabel } from "@/components/ui/field";

type CustomerInsert = TablesInsert<"profiles">;

const customerFormSchema = z.object({
  membership_id: z
    .string()
    .min(1, "Membership ID is required")
    .min(2, "Membership ID must be at least 2 characters"),
  membership_status: z.enum(["pending_payment", "active", "expired", "cancelled"]).optional().nullable(),
  membership_type: z.enum(["none", "regular", "silver_prepay", "gold_prepay"]).optional().nullable(),
  total_points: z
    .number()
    .min(0, "Points must be at least 0")
    .nullable()
    .optional(),
  preferred_language: z.enum(["en", "fr"]).optional().nullable(),
  membership_start_date: z.string().optional().nullable(),
  membership_end_date: z.string().optional().nullable(),
  assigned_location_id: z.string().nullable().optional(),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

interface CustomerFormProps {
  id?: string;
  children: React.ReactNode;
}

export function CustomerForm({ id, children }: CustomerFormProps) {
  const [open, setOpen] = useState(false);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const { data: customer } = useCustomer(id, { enabled: !!id && open });

  const defaultValues = {
    membership_id: "",
    membership_status: "active" as const,
    membership_type: "none" as const,
    total_points: 0,
    preferred_language: "en" as const,
    membership_start_date: "",
    membership_end_date: "",
    assigned_location_id: null,
  };

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues,
  });

  const isEditing = !!id;

  const onSubmit = (data: CustomerFormData) => {
    if (isEditing) {
      updateCustomer.mutate(
        { id, updates: data },
        {
          onSuccess: () => {
            setOpen(false);
            form.reset();
          },
        }
      );
    } else {
      createCustomer.mutate(data as CustomerInsert, {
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

  // Reset form when customer data is loaded
  if (customer && isEditing) {
    form.reset({
      membership_id: customer.membership_id || "",
      membership_status: customer.membership_status || null,
      membership_type: customer.membership_type || null,
      total_points: customer.total_points || 0,
      preferred_language: customer.preferred_language || null,
      membership_start_date: customer.membership_start_date || null,
      membership_end_date: customer.membership_end_date || null,
      assigned_location_id: customer.assigned_location_id || null,
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Customer" : "Add New Customer"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="membership_id">Membership ID</FieldLabel>
            <Input
              {...form.register("membership_id")}
              placeholder="Enter membership ID"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.membership_id && (
              <p className="text-sm text-red-600">
                {form.formState.errors.membership_id.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="membership_status">Membership Status</FieldLabel>
            <Select
              value={form.watch("membership_status") || ""}
              onValueChange={(value) =>
                form.setValue("membership_status", value as any)
              }
            >
              <SelectTrigger>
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
              onValueChange={(value) =>
                form.setValue("membership_type", value as any)
              }
            >
              <SelectTrigger>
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
              onValueChange={(value) =>
                form.setValue("preferred_language", value as any)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">French</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <FieldLabel htmlFor="membership_start_date">Membership Start Date</FieldLabel>
            <Input
              type="date"
              {...form.register("membership_start_date")}
              disabled={form.formState.isSubmitting}
            />
          </div>

          <div>
            <FieldLabel htmlFor="membership_end_date">Membership End Date</FieldLabel>
            <Input
              type="date"
              {...form.register("membership_end_date")}
              disabled={form.formState.isSubmitting}
            />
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
              {form.formState.isSubmitting
                ? "Saving..."
                : isEditing
                ? "Update"
                : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
