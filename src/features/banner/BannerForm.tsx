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
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { useBanner, useCreateBanner, useUpdateBanner } from "./useBanners";
import { useAllProducts } from "../product/useProducts";
 import SingleFileUpload from "@/components/SingleFileUpload";

const bannerFormSchema = z.object({
  title: z.string().min(1, "Title is required").min(2, "Title must be at least 2 characters"),
  title_fr: z.string().min(1, "Title is required").min(2, "Title must be at least 2 characters"),
  image: z.string().min(1, "Image is required"),
  is_active: z.boolean(),
  product_ids: z.array(z.string()).optional(),
});

type BannerFormData = z.infer<typeof bannerFormSchema>;

interface BannerFormProps {
  id?: string | number;
  children: React.ReactNode;
}

export function BannerForm({ id, children }: BannerFormProps) {
  const [open, setOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const { data: banner } = useBanner(id, { enabled: !!id && open });
  const { data: productsData } = useAllProducts(productSearch);

  const checkboxId = useId();

  const form = useForm<BannerFormData>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      title: "",
      title_fr: "",
      image: "",
      is_active: true,
      product_ids: [],
    },
  });

  useEffect(() => {
    if (banner && !form.formState.isDirty) {
      form.reset({
        title: banner.title ?? "",
        title_fr: banner.title_fr ?? "",
        image: banner.image ?? "",
        is_active: banner.is_active ?? true,
        product_ids: banner.banner_products?.map((bp) => bp.product_id) ?? [],
      });
    }
  }, [banner, form]);

  const onSubmit = (data: BannerFormData) => {
    if (id) {
      updateBanner.mutate({
        id,
        updates: data,
      });
    } else {
      createBanner.mutate(data);
    }

    setOpen(false);
    form.reset();
  };

  const handleClose = () => {
    setOpen(false);
    form.reset();
  };

  console.log(form.watch("product_ids"))

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Banner" : "Create New Banner"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <FieldLabel htmlFor="title">Title (English)</FieldLabel>
            <Input id="title" {...form.register("title")} placeholder="Enter banner title" />
            {form.formState.errors.title && (
              <p className="text-xs text-red-600">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <FieldLabel htmlFor="title_fr">Title (French)</FieldLabel>
            <Input id="title_fr" {...form.register("title_fr")} placeholder="Entrez le titre de la bannière" />
            {form.formState.errors.title_fr && (
              <p className="text-xs text-red-600">{form.formState.errors.title_fr.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <SingleFileUpload
              value={form.watch("image")}
              onChange={(url) => form.setValue("image", url || "", { shouldValidate: true })}
              accept="image/*"
              label="Banner Image"
              bucket="images"
              folder="banner"
              error={form.formState.errors.image?.message}
            />
          </div>

          <div className="space-y-2">
            <FieldLabel>Products</FieldLabel>
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between">
                  {(form.watch("product_ids")?.length || 0) > 0
                    ? `${form.watch("product_ids")?.length || 0} product(s) selected`
                    : "Select products"}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80 max-h-80 overflow-y-auto" align="start">
                <DropdownMenuLabel>Select Products</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2" onClick={(e) => e.preventDefault()}>
                  <Input
                    placeholder="Search products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full"
                    onClick={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    onBlur={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    onKeyUp={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onMouseUp={(e) => e.stopPropagation()}
                  />
                </div>
                <DropdownMenuSeparator />
                <div className="max-h-48 overflow-y-auto">
                  {(productsData || []).map((product) => {
                    const isSelected = form.watch("product_ids")?.includes(product.id) || false;
                    return (
                      <DropdownMenuCheckboxItem
                        key={product.id}
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          const currentIds = form.watch("product_ids") || [];
                          if (checked) {
                            form.setValue("product_ids", [...currentIds, product.id], {
                              shouldValidate: true,
                            });
                          } else {
                            form.setValue(
                              "product_ids",
                              currentIds.filter((id) => id !== product.id),
                              { shouldValidate: true }
                            );
                          }
                        }}
                        onSelect={(e) => e.preventDefault()}
                      >
                        {product.name_en}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
                  {productsData?.length === 0 && (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No products found
                    </div>
                  )}
                </div>
                <DropdownMenuSeparator />
                <div className="flex justify-end p-2">
                  <Button
                    size="sm"
                    onClick={() => setDropdownOpen(false)}
                  >
                    OK
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id={checkboxId}
              checked={form.watch("is_active")}
              onCheckedChange={(checked) => {
                form.setValue("is_active", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }}
            />
            <FieldLabel htmlFor={checkboxId}>Active</FieldLabel>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createBanner.isPending || updateBanner.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createBanner.isPending || updateBanner.isPending}>
              {createBanner.isPending || updateBanner.isPending
                ? "Saving..."
                : id
                  ? "Update Banner"
                  : "Create Banner"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
