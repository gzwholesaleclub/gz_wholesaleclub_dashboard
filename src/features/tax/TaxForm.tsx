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
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { useCreateTax, useUpdateTax, useTax } from "./useTaxes";

const taxFormSchema = z.object({
  name: z
    .string()
    .min(1, "Tax name is required")
    .min(2, "Name must be at least 2 characters"),
  percentage: z.number().min(0, "Percentage must be at least 0").max(100, "Percentage cannot exceed 100"),
  is_active: z.boolean().optional(),
});

type TaxFormData = z.infer<typeof taxFormSchema>;

interface TaxFormProps {
  id?: string;
  children: React.ReactNode;
}

export function TaxForm({ id, children }: TaxFormProps) {
  const [open, setOpen] = useState(false);
  const createTax = useCreateTax();
  const updateTax = useUpdateTax();
  const { data: tax } = useTax(id);

  const form = useForm<TaxFormData>({
    resolver: zodResolver(taxFormSchema),
    defaultValues: {
      name: "",
      percentage: 0,
      is_active: true,
    },
  });

  const onSubmit = (data: TaxFormData) => {
    const payload = {
      ...data,
      is_active: data.is_active ?? true,
      is_deleted: false,
    };

    if (id) {
      updateTax.mutate(
        { id, ...payload },
        {
          onSuccess: () => {
            setOpen(false);
            form.reset();
          },
        }
      );
    } else {
      createTax.mutate(payload, {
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

  // Reset form when tax data loads
  useEffect(() => {
    if (tax) {
      form.reset({
        name: tax.name || "",
        percentage: tax.percentage || 0,
        is_active: tax.is_active ?? true,
      });
    }
  }, [tax, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {id ? "Edit Tax" : "Add Tax"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input
              {...form.register("name")}
              placeholder="e.g. GST, VAT"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="percentage">Percentage (%)</FieldLabel>
            <Input
              type="number"
              step="0.01"
              {...form.register("percentage", { valueAsNumber: true })}
              placeholder="0.00"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.percentage && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.percentage.message}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="is_active"
              checked={form.watch("is_active")}
              onCheckedChange={(checked) => {
                form.setValue("is_active", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }}
            />
            <FieldLabel htmlFor="is_active">Active</FieldLabel>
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
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? "Saving..."
                : id
                ? "Update"
                : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
