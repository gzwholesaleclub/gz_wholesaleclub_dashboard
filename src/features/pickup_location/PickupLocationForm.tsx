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
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from "@/components/ui/command";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCreatePickupLocation,
  useUpdatePickupLocation,
  usePickupLocation,
} from "./usePickupLocations";
import { FieldLabel } from "@/components/ui/field";
// import { useAllAgents } from "../agent/useAgents";
// import { cn } from "@/lib/utils";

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
  registration_fee: z.number().min(0, "Registration fee must be at least 0"),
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
      // agent_user_id: undefined,
      registration_fee: 50,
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
        registration_fee: pickupLocation.registration_fee ?? 50,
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

          <div>
            <FieldLabel htmlFor="registration_fee">Registration Fee</FieldLabel>
            <Input
              type="number"
              step="0.01"
              {...form.register("registration_fee", { valueAsNumber: true })}
              placeholder="Enter registration fee"
              disabled={form.formState.isSubmitting}
            />
            {form.formState.errors.registration_fee && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.registration_fee.message}
              </p>
            )}
          </div>

          {/* <div>
            <FieldLabel htmlFor="agent_user_id">Agent</FieldLabel>
            <Popover
              open={agentComboboxOpen}
              onOpenChange={setAgentComboboxOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={agentComboboxOpen}
                  className="w-full justify-between"
                >
                  {form.watch("agent_user_id")
                    ? agents?.find(
                        (agent) =>
                          agent.id.toString() === form.watch("agent_user_id")
                      )?.full_name
                    : "Select an agent..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search agent..." />
                  <CommandList>
                    <CommandEmpty>No agent found.</CommandEmpty>
                    <CommandGroup>
                      {agents?.map((agent) => (
                        <CommandItem
                          key={agent.id}
                          value={agent.full_name || ""}
                          onSelect={() => {
                            form.setValue(
                              "agent_user_id",
                              form.watch("agent_user_id") ===
                                agent.id.toString()
                                ? ""
                                : agent.id.toString(),
                              {
                                shouldValidate: true,
                              }
                            );
                            setAgentComboboxOpen(false);
                          }}
                        >
                          {agent.full_name}
                          <Check
                            className={cn(
                              "ml-auto h-4 w-4",
                              form.watch("agent_user_id") ===
                                agent.id.toString()
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {form.formState.errors.agent_user_id && (
              <p className="text-xs text-red-600 mt-1">
                {form.formState.errors.agent_user_id.message}
              </p>
            )}
          </div> */}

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
