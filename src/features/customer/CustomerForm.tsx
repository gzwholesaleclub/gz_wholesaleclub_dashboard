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
  full_name: z.string().min(1, "Full name is required"),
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
    full_name: "",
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
        full_name: customer.full_name || "",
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
            <FieldLabel htmlFor="full_name">Full Name</FieldLabel>
            <Input
              {...form.register("full_name")}
              placeholder="Enter full name"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.full_name && (
              <p className="text-sm text-red-600">
                {form.formState.errors.full_name.message}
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
