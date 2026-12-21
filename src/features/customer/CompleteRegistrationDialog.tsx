import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClipboardCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Tables } from "@/types/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Keep in step with the Flutter app's registration_controller.dart
const STATES_BY_COUNTRY: Record<string, string[]> = {
  "United States": ["California", "Texas", "Florida", "New York", "Illinois", "Other"],
  Canada: [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan",
    "Northwest Territories", "Nunavut", "Yukon", "Other",
  ],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland", "Other"],
  Australia: [
    "New South Wales", "Victoria", "Queensland", "Western Australia",
    "South Australia", "Tasmania", "Other",
  ],
  India: ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Kerala", "Other"],
  Other: ["Other"],
};

type Customer = Tables<"profiles">;

function initialValues(customer: Customer) {
  // Only prefill dropdowns with values that are actually in the lists
  const country = customer.nationality && STATES_BY_COUNTRY[customer.nationality] ? customer.nationality : "";
  const state = country && STATES_BY_COUNTRY[country].includes(customer.state ?? "") ? customer.state! : "";

  return {
    firstName: "",
    lastName: "",
    email: customer.email ?? "",
    country,
    state,
    city: customer.city ?? "",
    address: customer.address ?? "",
    postalCode: customer.postal_code ?? "",
    locationId: customer.default_pickup_location_id ?? "",
    referralCode: "",
  };
}

export function CompleteRegistrationDialog({ customer }: { customer: Customer }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(() => initialValues(customer));
  const hasName = !!customer.full_name?.trim();

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const { data: locations } = useQuery({
    queryKey: ["pickup_locations", "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pickup_locations")
        .select("id, name")
        .eq("is_active", true)
        .eq("is_deleted", false)
        .order("name");
      if (error) throw error;
      return data;
    },
    enabled: open,
  });

  const completeRegistration = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("admin_complete_registration", {
        p_user_id: customer.id,
        p_email: values.email,
        p_nationality: values.country,
        p_state: values.state,
        p_city: values.city,
        p_address: values.address,
        p_postal_code: values.postalCode,
        p_location_id: values.locationId,
        p_first_name: hasName ? undefined : values.firstName,
        p_last_name: hasName ? undefined : values.lastName,
        p_referral_code: values.referralCode || undefined,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Registration completed.");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["customer", customer.id] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["membership_payments"] });
      queryClient.invalidateQueries({ queryKey: ["referrals"] });
    },
    onError: (error) => toast.error(error.message || "Failed to complete registration"),
  });

  const handleOpenChange = (next: boolean) => {
    if (next) setValues(initialValues(customer));
    setOpen(next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!values.country || !values.state || !values.locationId) {
      toast.error("Select a country, state and pickup location.");
      return;
    }
    completeRegistration.mutate();
  };

  const textField = (key: keyof typeof values, label: string, props?: React.ComponentProps<"input">) => (
    <div className="space-y-2">
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} value={values[key]} onChange={(e) => set(key)(e.target.value)} required {...props} />
    </div>
  );

  const selectField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    options: { value: string; label: string }[],
  ) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full" aria-label={label}>
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const asOptions = (items: string[]) => items.map((item) => ({ value: item, label: item }));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <ClipboardCheck className="h-4 w-4 mr-2" />
          Complete Registration
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Complete registration</DialogTitle>
            <DialogDescription>
              {hasName ? `Fill in the remaining details for ${customer.full_name}.` : "Fill in the customer's details."}
            </DialogDescription>
          </DialogHeader>

          {!hasName && (
            <div className="grid gap-4 sm:grid-cols-2">
              {textField("firstName", "First Name")}
              {textField("lastName", "Last Name")}
            </div>
          )}
          {textField("email", "Email", { type: "email" })}
          {selectField(
            "Pickup Location",
            values.locationId,
            set("locationId"),
            (locations ?? []).map((location) => ({ value: location.id, label: location.name })),
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {selectField(
              "Country",
              values.country,
              (country) => setValues((current) => ({ ...current, country, state: "" })),
              asOptions(Object.keys(STATES_BY_COUNTRY)),
            )}
            {selectField("State", values.state, set("state"), asOptions(STATES_BY_COUNTRY[values.country] ?? []))}
          </div>
          {textField("address", "Address")}
          <div className="grid gap-4 sm:grid-cols-2">
            {textField("city", "City")}
            {textField("postalCode", "Pincode", { minLength: 5 })}
          </div>
          {textField("referralCode", "Referral Code (optional)", { required: false })}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={completeRegistration.isPending}>
              {completeRegistration.isPending ? "Saving..." : "Complete Registration"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
