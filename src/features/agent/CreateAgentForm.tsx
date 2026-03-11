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
import { useCreateAgent } from "./useAgents";
import { useAllPickupLocations } from "../pickup_location/usePickupLocations";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { toast } from "sonner";

const createAgentFormSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    location_id: z.string().min(1, "Location is required"),
    full_name: z.string().min(1, "Full name is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type CreateAgentFormData = z.infer<typeof createAgentFormSchema>;

interface CreateAgentFormProps {
  children: React.ReactNode;
}

export function CreateAgentForm({ children }: CreateAgentFormProps) {
  const [open, setOpen] = useState(false);
  const createAgent = useCreateAgent();
  const { data: locations } = useAllPickupLocations();

  const defaultValues = {
    email: "",
    password: "",
    confirmPassword: "",
    location_id: "",
    full_name: ""
  };

  const form = useForm<CreateAgentFormData>({
    resolver: zodResolver(createAgentFormSchema),
    defaultValues,
  });

  const onSubmit = (data: CreateAgentFormData) => {
    const { confirmPassword, ...agentData } = data;

    createAgent.mutate(agentData, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
        toast.success("Agent created successfully");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to create agent");
      }
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      form.reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Agent</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="full_name">Full Name</FieldLabel>
              <Input
                id="full_name"
                type="text"
                {...form.register("full_name")}
                placeholder="Enter full name"
                disabled={createAgent.isPending}
              />
              {form.formState.errors.full_name && (
                <FieldError>
                  {form.formState.errors.full_name.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                {...form.register("email")}
                placeholder="Enter email address"
                disabled={createAgent.isPending}
              />
              {form.formState.errors.email && (
                <FieldError>
                  {form.formState.errors.email.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                {...form.register("password")}
                placeholder="Enter password"
                disabled={createAgent.isPending}
              />
              {form.formState.errors.password && (
                <FieldError>
                  {form.formState.errors.password.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
              <Input
                id="confirmPassword"
                type="password"
                {...form.register("confirmPassword")}
                placeholder="Confirm password"
                disabled={createAgent.isPending}
              />
              {form.formState.errors.confirmPassword && (
                <FieldError>
                  {form.formState.errors.confirmPassword.message}
                </FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="location_id">Assigned Location</FieldLabel>
              <Select
                value={form.watch("location_id") || ""}
                onValueChange={(value) => form.setValue("location_id", value, { shouldValidate: true })}
                disabled={createAgent.isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations?.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.location_id && (
                <FieldError>
                  {form.formState.errors.location_id.message}
                </FieldError>
              )}
            </Field>
          </FieldGroup>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createAgent.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createAgent.isPending}
            >
              {createAgent.isPending ? "Creating..." : "Create Agent"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
