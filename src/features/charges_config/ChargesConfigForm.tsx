import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/ui/field";
import { Loader2, Save } from "lucide-react";
import { useChargesConfig, useCreateChargesConfig, useUpdateChargesConfig } from "./useChargesConfig";

const chargesConfigSchema = z.object({
  tax_percentage: z
    .number()
    .nullable()
    .refine((val) => val === null || (val >= 0 && val <= 100), {
      message: "Tax percentage must be between 0 and 100",
    }),
  service_charge_percentage: z
    .number()
    .nullable()
    .refine((val) => val === null || (val >= 0 && val <= 100), {
      message: "Service charge percentage must be between 0 and 100",
    }),
});

type ChargesConfigFormData = z.infer<typeof chargesConfigSchema>;

export default function ChargesConfigForm() {
  const { data: chargesConfig, isLoading, error, refetch } = useChargesConfig();
  const createChargesConfig = useCreateChargesConfig();
  const updateChargesConfig = useUpdateChargesConfig();

  const form = useForm<ChargesConfigFormData>({
    resolver: zodResolver(chargesConfigSchema),
    defaultValues: {
      tax_percentage: null,
      service_charge_percentage: null,
    },
  });

  // Reset form when charges config data loads
  useEffect(() => {
    if (chargesConfig && !form.formState.isDirty) {
      form.reset({
        tax_percentage: chargesConfig.tax_percentage,
        service_charge_percentage: chargesConfig.service_charge_percentage,
      });
    }
  }, [chargesConfig, form]);

  const onSubmit = (data: ChargesConfigFormData) => {
    if (chargesConfig) {
      // Update existing config
      updateChargesConfig.mutate({
        id: chargesConfig.id.toString(),
        updates: data,
      });
    } else {
      // Create new config
      createChargesConfig.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Tax & Other Charges</CardTitle>
          <CardDescription>Loading configuration...</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Charges Configuration</CardTitle>
          <CardDescription>Error loading configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Failed to load charges configuration. Please try again.</p>
          <Button onClick={() => refetch()} className="mt-2">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {chargesConfig ? "Edit Tax & service charge" : "Create Tax & service charge"}
        </CardTitle>
        <CardDescription>
          Configure tax and service charge percentages applied to orders
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FieldLabel htmlFor="tax_percentage">Tax Percentage (%)</FieldLabel>
              <Input
                id="tax_percentage"
                type="number"
                placeholder="Enter tax percentage"
                min="0"
                max="100"
                step="0.01"
                {...form.register("tax_percentage", {
                  valueAsNumber: true,
                })}
              />
              {form.formState.errors.tax_percentage && (
                <p className="text-sm text-red-600">
                  {form.formState.errors.tax_percentage.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <FieldLabel htmlFor="service_charge_percentage">Service Charge Percentage (%)</FieldLabel>
              <Input
                id="service_charge_percentage"
                type="number"
                placeholder="Enter service charge percentage"
                min="0"
                max="100"
                step="0.01"
                {...form.register("service_charge_percentage", {
                  valueAsNumber: true,
                })}
              />
              {form.formState.errors.service_charge_percentage && (
                <p className="text-sm text-red-600">
                  {form.formState.errors.service_charge_percentage.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={createChargesConfig.isPending || updateChargesConfig.isPending}
            >
              {createChargesConfig.isPending || updateChargesConfig.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {chargesConfig ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {chargesConfig ? "Update Configuration" : "Create Configuration"}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
