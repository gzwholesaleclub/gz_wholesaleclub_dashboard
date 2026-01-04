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
import { Checkbox } from "@/components/ui/checkbox";
import { useCreateCategory, useUpdateCategory, useCategory } from "./useCategories";
import { FieldLabel } from "@/components/ui/field";

const categoryFormSchema = z.object({
  name_en: z
    .string()
    .min(1, "Category name (EN) is required")
    .min(2, "Category name must be at least 2 characters"),
  name_fr: z
    .string()
    .min(1, "Category name (FR) is required")
    .min(2, "Category name must be at least 2 characters"),
  is_active: z.boolean(),
});

type CategoryFormData = z.infer<typeof categoryFormSchema>;

interface CategoryFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function CategoryForm({ id, children }: CategoryFormProps) {
  const [open, setOpen] = useState(false);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const { data: category } = useCategory(id, { enabled: !!id && open });

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name_en: "",
      name_fr: "",
      is_active: true,
    },
  });

  // Reset form when category data loads
  useEffect(() => {
    if (category && !form.formState.isDirty) {
      form.reset({
        name_en: category.name_en || "",
        name_fr: category.name_fr || "",
        is_active: category.is_active ?? true,
      });
    }
  }, [category, form]);

  const onSubmit = (data: CategoryFormData) => {
    if (id) {
      updateCategory.mutate({
        id,
        updates: data,
      });
    } else {
      createCategory.mutate(data);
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
          <DialogTitle>
            {id ? "Edit Category" : "Create New Category"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="name_en">Name (English)</FieldLabel>
            <Input
              id="name_en"
              {...form.register("name_en")}
              placeholder="Enter category name in English"
            />
            {form.formState.errors.name_en && (
              <p className="text-xs text-red-600">
                {form.formState.errors.name_en.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="name_fr">Name (French)</FieldLabel>
            <Input
              id="name_fr"
              {...form.register("name_fr")}
              placeholder="Enter category name in French"
            />
            {form.formState.errors.name_fr && (
              <p className="text-xs text-red-600">
                {form.formState.errors.name_fr.message}
              </p>
            )}
          </div>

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
              onClick={handleClose}
              disabled={createCategory.isPending || updateCategory.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createCategory.isPending || updateCategory.isPending}
            >
              {createCategory.isPending || updateCategory.isPending
                ? "Saving..."
                : id
                ? "Update Category"
                : "Create Category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
