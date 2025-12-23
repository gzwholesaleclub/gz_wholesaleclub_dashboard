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
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { useBrand, useCreateBrand, useUpdateBrand } from "./useBrands";
import SingleFileUpload from "@/components/SingleFileUpload";

const brandFormSchema = z.object({
  image: z.string().nullable().optional(),
  name_en: z
    .string()
    .min(1, "Brand name (EN) is required")
    .min(2, "Brand name must be at least 2 characters"),
  name_fr: z
    .string()
    .min(1, "Brand name (FR) is required")
    .min(2, "Brand name must be at least 2 characters"),
  is_active: z.boolean(),
});

type BrandFormData = z.infer<typeof brandFormSchema>;

interface BrandFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function BrandForm({ id, children }: BrandFormProps) {
  const [open, setOpen] = useState(false);
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const { data: brand } = useBrand(id, { enabled: !!id && open });

  const activeId = useId();

  const form = useForm<BrandFormData>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: {
      image: null,
      name_en: "",
      name_fr: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (brand && !form.formState.isDirty) {
      form.reset({
        image: brand.image ?? null,
        name_en: brand.name_en ?? "",
        name_fr: brand.name_fr ?? "",
        is_active: brand.is_active ?? true,
      });
    }
  }, [brand, form]);

  const onSubmit = (data: BrandFormData) => {
    if (id) {
      updateBrand.mutate({
        id,
        updates: data,
      });
    } else {
      createBrand.mutate(data);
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Brand" : "Create New Brand"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <SingleFileUpload
              value={form.watch("image")}
              onChange={(url) =>
                form.setValue("image", url, { shouldDirty: true, shouldTouch: true })
              }
              accept="image/*"
              label="Brand Image"
              bucket="images"
              folder="brand"
              error={form.formState.errors.image?.message}
            />
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="name_en">Name (English)</FieldLabel>
            <Input
              id="name_en"
              {...form.register("name_en")}
              placeholder="Enter brand name in English"
            />
            {form.formState.errors.name_en && (
              <p className="text-sm text-red-600">
                {form.formState.errors.name_en.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="name_fr">Name (French)</FieldLabel>
            <Input
              id="name_fr"
              {...form.register("name_fr")}
              placeholder="Enter brand name in French"
            />
            {form.formState.errors.name_fr && (
              <p className="text-sm text-red-600">
                {form.formState.errors.name_fr.message}
              </p>
            )}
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
              disabled={createBrand.isPending || updateBrand.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createBrand.isPending || updateBrand.isPending}
            >
              {createBrand.isPending || updateBrand.isPending
                ? "Saving..."
                : id
                  ? "Update Brand"
                  : "Create Brand"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
