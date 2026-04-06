import { useEffect, useId, useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import {
  useAllProducts,
  useCreateProductOffer,
  useProductOffer,
  useUpdateProductOffer,
} from "./useProductOffers";
import { formatDateToISO } from "@/utils/date";

const productOfferFormSchema = z
  .object({
    product_id: z.string().min(1, "Product is required"),
    offer_type: z
      .string()
      .min(1, "Offer type is required")
      .refine(
        (value) => value === "percentage" || value === "flat",
        "Invalid offer type"
      ),
    offer_value: z.number().min(0, "Offer value must be at least 0"),
    start_date: z.string().min(1, "Start date is required"),
    end_date: z.string().min(1, "End date is required"),
    is_active: z.boolean(),
  })
  .refine(
    (data) => {
      if (!data.start_date || !data.end_date) return true;

      const start = new Date(data.start_date);
      const end = new Date(data.end_date);

      return start < end;
    },
    {
      message: "End date must be later than start date",
      path: ["end_date"],
    }
  );

type ProductOfferFormData = z.infer<typeof productOfferFormSchema>;

interface ProductOfferFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function ProductOfferForm({ id, children }: ProductOfferFormProps) {
  const [open, setOpen] = useState(false);
  const createOffer = useCreateProductOffer();
  const updateOffer = useUpdateProductOffer();
  const { data: offer } = useProductOffer(id, { enabled: !!id && open });
  const { data: products } = useAllProducts({ enabled: open });

  const activeId = useId();

  const form = useForm<ProductOfferFormData>({
    resolver: zodResolver(productOfferFormSchema),
    defaultValues: {
      product_id: "",
      offer_type: "percentage",
      offer_value: undefined,
      start_date: undefined,
      end_date: undefined,
      is_active: true,
    },
  });

  useEffect(() => {
    if (offer && !form.formState.isDirty) {
      form.reset({
        product_id: offer.product_id ?? "",
        offer_type: offer.offer_type ?? "percentage",
        offer_value: offer.offer_value ?? undefined,
        start_date: offer.start_date
          ? formatDateToISO(new Date(offer.start_date))
          : undefined,
        end_date: offer.end_date
          ? formatDateToISO(new Date(offer.end_date))
          : undefined,
        is_active: offer.is_active ?? true,
      });
    }
  }, [offer, form]);

  const onSubmit = (data: ProductOfferFormData) => {
    const payload = {
      ...data,
      start_date: data.start_date || null,
      end_date: data.end_date || null,
    };

    if (id) {
      updateOffer.mutate({
        id,
        updates: payload,
      });
    } else {
      createOffer.mutate(payload);
    }

    setOpen(false);
    form.reset();
  };

  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>
            {id ? "Edit Product Offer" : "Create Product Offer"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel>Product</FieldLabel>
            <Select
              value={form.watch("product_id")}
              onValueChange={(value) => {
                form.setValue("product_id", value, { shouldValidate: true });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a product" />
              </SelectTrigger>
              <SelectContent>
                {(products ?? []).map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.product_id && (
              <p className="text-xs text-red-600">
                {form.formState.errors.product_id.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <FieldLabel>Offer Type</FieldLabel>
              <Select
                value={form.watch("offer_type")}
                onValueChange={(value) => {
                  form.setValue("offer_type", value, {
                    shouldDirty: true,
                    shouldTouch: true,
                  });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="flat">Flat</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.offer_type && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.offer_type.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <FieldLabel htmlFor="offer_value">Offer Value</FieldLabel>
              <Input
                id="offer_value"
                type="number"
                step="0.01"
                {...form.register("offer_value", { valueAsNumber: true })}
                placeholder="0"
              />
              {form.formState.errors.offer_value && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.offer_value.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <FieldLabel htmlFor="start_date">Start Date</FieldLabel>
              <Input
                id="start_date"
                type="date"
                {...form.register("start_date")}
              />
              {form.formState.errors.start_date && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.start_date.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <FieldLabel htmlFor="end_date">End Date</FieldLabel>
              <Input id="end_date" type="date" {...form.register("end_date")} />
              {form.formState.errors.end_date && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.end_date.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id={activeId}
              checked={form.watch("is_active")}
              onCheckedChange={(checked) => {
                form.setValue("is_active", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }}
            />
            <FieldLabel htmlFor={activeId}>Active</FieldLabel>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createOffer.isPending || updateOffer.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createOffer.isPending || updateOffer.isPending}
            >
              {createOffer.isPending || updateOffer.isPending
                ? "Saving..."
                : id
                ? "Update Offer"
                : "Create Offer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
