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
import { useCreatePickupLocation, useUpdatePickupLocation, usePickupLocation } from "./usePickupLocations";
import { FieldLabel } from "@/components/ui/field";
import { useAllAgents } from "../agent/useAgents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const pickupLocationFormSchema = z.object({
  name: z
    .string()
    .min(1, "Pickup location name is required")
    .min(2, "Name must be at least 2 characters"),
  address: z
    .string()
    .min(1, "Address is required")
    .min(5, "Address must be at least 5 characters"),
  agent_user_id: z.string().uuid().optional().nullable(),
});

type PickupLocationFormData = z.infer<typeof pickupLocationFormSchema>;

interface PickupLocationFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function PickupLocationForm({ id, children }: PickupLocationFormProps) {
  const [open, setOpen] = useState(false);
  const createPickupLocation = useCreatePickupLocation();
  const updatePickupLocation = useUpdatePickupLocation();
  const { data: pickupLocation } = usePickupLocation(id, { enabled: !!id && open });

  const { data: agents } = useAllAgents();

  const form = useForm<PickupLocationFormData>({
    resolver: zodResolver(pickupLocationFormSchema),
    defaultValues: {
      name: "",
      address: "",
      agent_user_id: null,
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
        address: pickupLocation.address || "",
        agent_user_id: pickupLocation.agent_user_id || null,
      });
    }
  }, [pickupLocation, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Pickup Location" : "Add Pickup Location"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input
              {...form.register("name")}
              placeholder="Enter pickup location name"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-red-600">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <FieldLabel htmlFor="address">Address</FieldLabel>
            <Input
              {...form.register("address")}
              placeholder="Enter address"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.address && (
              <p className="text-sm text-red-600">
                {form.formState.errors.address.message}
              </p>
            )}
          </div>

                  <div>
              <FieldLabel htmlFor="agent_user_id">Agent</FieldLabel>
              <Select
                value={form.watch("agent_user_id")?.toString() || ""}
                onValueChange={(value) =>
                  form.setValue("agent_user_id", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an agent" />
                </SelectTrigger>
                <SelectContent>
                  {agents?.map((agent) => (
                    <SelectItem
                      key={agent.id}
                      value={agent.id.toString()}
                    >
                      {agent.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.agent_user_id && (
                <p className="text-sm text-red-600 mt-1">
                  {form.formState.errors.agent_user_id.message}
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
