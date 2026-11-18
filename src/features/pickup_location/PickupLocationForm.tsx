import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
// import { Check, ChevronsUpDown } from "lucide-react";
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
import {
  useCreatePickupLocation,
  useUpdatePickupLocation,
  usePickupLocation,
} from "./usePickupLocations";
import { FieldLabel } from "@/components/ui/field";

const pickupLocationFormSchema = z.object({
  name: z
    .string()
    .min(1, "Pickup location name is required")
    .min(2, "Name must be at least 2 characters"),
  name_fr: z
    .string()
    .min(1, "Pickup location name is required")
    .min(2, "Name must be at least 2 characters"),
  address: z
    .string()
    .min(1, "Address is required")
    .min(5, "Address must be at least 5 characters"),
  address_fr: z
    .string()
    .min(1, "Address is required")
    .min(5, "Address must be at least 5 characters"),
  // agent_user_id: z.string().min(1, "Agent is required"),
  is_active: z.boolean().optional(),
  pickup_enabled: z.boolean(),
  delivery_enabled: z.boolean(),
  allowed_payment_methods: z.array(z.enum(["points", "cash_at_pickup", "card"])),
}).refine((d) => d.pickup_enabled || d.delivery_enabled, {
  message: "Enable pickup, delivery, or both",
  path: ["pickup_enabled"],
});

type PickupLocationFormData = z.infer<typeof pickupLocationFormSchema>;

interface PickupLocationFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function PickupLocationForm({ id, children }: PickupLocationFormProps) {
  const [open, setOpen] = useState(false);
  // const [agentComboboxOpen, setAgentComboboxOpen] = useState(false);
  const createPickupLocation = useCreatePickupLocation();
  const updatePickupLocation = useUpdatePickupLocation();
  const { data: pickupLocation } = usePickupLocation(id, {
    enabled: !!id && open,
  });

  // const { data: agents } = useAllAgents();

  const form = useForm<PickupLocationFormData>({
    resolver: zodResolver(pickupLocationFormSchema),
    defaultValues: {
      name: "",
      name_fr: "",
      address: "",
      address_fr: "",
      pickup_enabled: true,
      delivery_enabled: false,
      allowed_payment_methods: ['cash_at_pickup', 'card', 'points'],
    },
  });

  const onSubmit = (data: PickupLocationFormData) => {
    if (id) {
      updatePickupLocation.mutate(
        { id: id.toString(), updates: data },
        {
          onSuccess: () => {
            setOpen(false);
            form.reset();
          },
        }
      );
    } else {
      createPickupLocation.mutate(data, {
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

  // Reset form when pickup location data loads
  useEffect(() => {
    if (pickupLocation) {
      form.reset({
        name: pickupLocation.name || "",
        name_fr: pickupLocation.name_fr || "",
        address: pickupLocation.address || "",
        address_fr: pickupLocation.address_fr || "",
        // agent_user_id: pickupLocation.agent_user_id || undefined,
        is_active: pickupLocation.is_active ?? true,
        pickup_enabled: pickupLocation.pickup_enabled ?? true,
        delivery_enabled: pickupLocation.delivery_enabled ?? false,
        allowed_payment_methods: pickupLocation.allowed_payment_methods || ['cash_at_pickup', 'card', 'points'],
      });
    }
  }, [pickupLocation, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {id ? "Edit Pickup Location" : "Add Pickup Location"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="name">Name (English)</FieldLabel>
            <Input
              {...form.register("name")}
              placeholder="Enter pickup location name"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="name_fr">Name (French)</FieldLabel>
            <Input
              {...form.register("name_fr")}
              placeholder="Entrez le nom du lieu de ramassage"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.name_fr && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.name_fr.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="address">Address (English)</FieldLabel>
            <Input
              {...form.register("address")}
              placeholder="Enter address"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.address && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.address.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="address_fr">Address (French)</FieldLabel>
            <Input
              {...form.register("address_fr")}
              placeholder="Entrez l'adresse"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.address_fr && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.address_fr.message}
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

          <div className="space-y-2">
            <FieldLabel>Fulfilment</FieldLabel>
            {(
              [
                { id: "pickup_enabled", label: "Pickup available" },
                { id: "delivery_enabled", label: "Delivery available" },
              ] as const
            ).map((opt) => (
              <div key={opt.id} className="flex items-center gap-2">
                <Checkbox
                  id={opt.id}
                  checked={form.watch(opt.id)}
                  onCheckedChange={(checked) =>
                    form.setValue(opt.id, checked === true, { shouldDirty: true, shouldValidate: true })
                  }
                />
                <FieldLabel htmlFor={opt.id}>{opt.label}</FieldLabel>
              </div>
            ))}
            {form.formState.errors.pickup_enabled && (
              <p className="text-xs text-red-600">{form.formState.errors.pickup_enabled.message}</p>
            )}
            {form.watch("delivery_enabled") && (
              <p className="text-xs text-muted-foreground">
                {id
                  ? "Use the map icon in the locations table to draw delivery zones."
                  : "Save the location first, then draw its delivery zones."}
              </p>
            )}
          </div>

          <div className="space-y-3">
            <FieldLabel>Allowed Payment Methods</FieldLabel>
            <div className="grid grid-cols-1 gap-2">
              {(
                [
                  { id: "cash_at_pickup", label: "Cash at Pickup" },
                  { id: "card", label: "Card" },
                  { id: "points", label: "Points" },
                ] as const
              ).map((method) => (
                <div key={method.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`method-${method.id}`}
                    checked={form.watch("allowed_payment_methods")?.includes(method.id)}
                    onCheckedChange={(checked) => {
                      const current = form.getValues("allowed_payment_methods") || [];
                      if (checked) {
                        form.setValue("allowed_payment_methods", [...current, method.id], {
                          shouldDirty: true,
                        });
                      } else {
                        form.setValue(
                          "allowed_payment_methods",
                          current.filter((m) => m !== method.id),
                          { shouldDirty: true }
                        );
                      }
                    }}
                  />
                  <label
                    htmlFor={`method-${method.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {method.label}
                  </label>
                </div>
              ))}
            </div>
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
