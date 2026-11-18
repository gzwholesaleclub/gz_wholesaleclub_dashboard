import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import type { DeliveryZone } from "./useDeliveryZones";

const num = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().min(0, "Must be 0 or more").nullable()
);

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  name_fr: z.string().optional(),
  delivery_fee: z.preprocess((v) => (v === "" ? 0 : Number(v)), z.number().min(0)),
  min_order_amount: z.preprocess((v) => (v === "" ? 0 : Number(v)), z.number().min(0)),
  free_delivery_above: num,
  est_minutes_min: num,
  est_minutes_max: num,
  is_active: z.boolean(),
});

export type ZoneFormValues = z.output<typeof schema>;
type ZoneFormInput = z.input<typeof schema>;

interface Props {
  zone: DeliveryZone | null; // null = new zone
  hasPolygon: boolean;
  saving: boolean;
  onSubmit: (values: ZoneFormValues) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

export function DeliveryZoneForm({ zone, hasPolygon, saving, onSubmit, onCancel, onDelete }: Props) {
  const form = useForm<ZoneFormInput, unknown, ZoneFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", name_fr: "", delivery_fee: 0, min_order_amount: 0,
      free_delivery_above: null, est_minutes_min: null, est_minutes_max: null, is_active: true,
    },
  });

  useEffect(() => {
    form.reset({
      name: zone?.name ?? "",
      name_fr: zone?.name_fr ?? "",
      delivery_fee: zone?.delivery_fee ?? 0,
      min_order_amount: zone?.min_order_amount ?? 0,
      free_delivery_above: zone?.free_delivery_above ?? null,
      est_minutes_min: zone?.est_minutes_min ?? null,
      est_minutes_max: zone?.est_minutes_max ?? null,
      is_active: zone?.is_active ?? true,
    });
  }, [zone, form]);

  const err = form.formState.errors;
  const field = (name: keyof ZoneFormInput, label: string, type = "text", step?: string) => (
    <div>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} type={type} step={step} {...form.register(name)} />
      {err[name] && <p className="text-xs text-red-600 mt-1">{String(err[name]?.message)}</p>}
    </div>
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      {field("name", "Zone name (English)")}
      {field("name_fr", "Zone name (French)")}
      <div className="grid grid-cols-2 gap-3">
        {field("delivery_fee", "Delivery fee", "number", "0.01")}
        {field("min_order_amount", "Minimum order", "number", "0.01")}
      </div>
      {field("free_delivery_above", "Free delivery above (optional)", "number", "0.01")}
      <div className="grid grid-cols-2 gap-3">
        {field("est_minutes_min", "ETA min (minutes)", "number")}
        {field("est_minutes_max", "ETA max (minutes)", "number")}
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="zone_is_active"
          checked={form.watch("is_active")}
          onCheckedChange={(c) => form.setValue("is_active", c === true, { shouldDirty: true })}
        />
        <FieldLabel htmlFor="zone_is_active">Active</FieldLabel>
      </div>
      <p className={`text-xs ${hasPolygon ? "text-green-700" : "text-amber-700"}`}>
        {hasPolygon
          ? "Area drawn. Drag the vertices on the map to adjust."
          : "Draw the delivery area on the map: click points, then click the first point to close."}
      </p>
      <div className="flex justify-between pt-2">
        <div>
          {onDelete && (
            <Button type="button" variant="ghost" className="text-red-600" onClick={onDelete} disabled={saving}>
              Delete
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving || !hasPolygon}>{saving ? "Saving..." : "Save zone"}</Button>
        </div>
      </div>
    </form>
  );
}
