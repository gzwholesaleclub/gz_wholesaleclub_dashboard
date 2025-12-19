import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { useUpdateAgent, useAgent } from "./useAgents";
import { FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAllPickupLocations } from "../pickup_location/usePickupLocations";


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
              <Select
                value={form.watch("assigned_location_id")?.toString() || ""}
                onValueChange={(value) =>
                  form.setValue("assigned_location_id", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a location" />
                </SelectTrigger>
                <SelectContent>
                  {locations?.map((location) => (
                    <SelectItem
                      key={location.id}
                      value={location.id.toString()}
                    >
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
