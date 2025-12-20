import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUpdateAgent, useAgent } from "./useAgents";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAllPickupLocations } from "../pickup_location/usePickupLocations";
import { cn } from "@/lib/utils";


const agentFormSchema = z.object({
  full_name: z.string().optional().nullable(),
  assigned_location_id: z.string().optional().nullable(),
  preferred_language: z.enum(["en", "fr"]).optional().nullable(),
});

type AgentFormData = z.infer<typeof agentFormSchema>;

interface AgentFormProps {
  id: string;
  children: React.ReactNode;
}

export function AgentForm({ id, children }: AgentFormProps) {
  const [open, setOpen] = useState(false);
  const [locationComboboxOpen, setLocationComboboxOpen] = useState(false);
  const updateAgent = useUpdateAgent();
  const { data: agent } = useAgent(id, { enabled: !!id && open });
  const { data: locations } = useAllPickupLocations();

  const defaultValues = {
    preferred_language: "en" as const,
  };

  const form = useForm<AgentFormData>({
    resolver: zodResolver(agentFormSchema),
    defaultValues,
  });


  const onSubmit = (data: AgentFormData) => {
    updateAgent.mutate(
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

  // Reset form when agent data is loaded
  useEffect(() => {
    if (agent) {
      form.reset({
        full_name: agent.full_name || null,
        assigned_location_id: agent.assigned_location_id || null,
        preferred_language: agent.preferred_language || null,
      });
    }
  }, [agent, form]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Agent</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          
          <div>
            <FieldLabel htmlFor="full_name">Full Name</FieldLabel>
            <Input
              id="full_name"
              {...form.register("full_name")}
              placeholder="Enter full name"
            />
          </div>
          
        <div>
              <FieldLabel htmlFor="assigned_location_id">Assigned Location</FieldLabel>
              <Popover open={locationComboboxOpen} onOpenChange={setLocationComboboxOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={locationComboboxOpen}
                    className="w-full justify-between"
                  >
                    {form.watch("assigned_location_id")
                      ? locations?.find((location) => location.id.toString() === form.watch("assigned_location_id"))?.name
                      : "Select a location..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search location..." />
                    <CommandList>
                      <CommandEmpty>No location found.</CommandEmpty>
                      <CommandGroup>
                        {locations?.map((location) => (
                          <CommandItem
                            key={location.id}
                            value={location.name || ""}
                            onSelect={() => {
                              form.setValue("assigned_location_id", form.watch("assigned_location_id") === location.id.toString() ? "" : location.id.toString());
                              setLocationComboboxOpen(false);
                            }}
                          >
                            {location.name}
                            <Check
                              className={cn(
                                "ml-auto h-4 w-4",
                                form.watch("assigned_location_id") === location.id.toString() ? "opacity-100" : "opacity-0"
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {form.formState.errors.assigned_location_id && (
                <p className="text-sm text-red-600 mt-1">
                  {form.formState.errors.assigned_location_id.message}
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
