import { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useCreateProduct, useUpdateProduct, useProduct } from "./useProducts";
import { useAllCategories } from "../category/useCategories";
import { useAllBrands } from "../brand/useBrands";
import type { TablesInsert } from "../../types/supabase";
import { FieldLabel } from "@/components/ui/field";
import SingleFileUpload from "@/components/SingleFileUpload";

type ProductInsert = TablesInsert<"products">;

const productFormSchema = z.object({
  name_en: z
    .string()
    .min(1, "Product name is required")
    .min(2, "Product name must be at least 2 characters"),
  name_fr: z.string().min(1, "Product name is required").min(2, "Product name must be at least 2 characters"),
  brand_id: z.string().min(1, "Brand is required"),
  price: z
    .number("Price is Required")
    .min(0, "Price must be at least 0"),
  stock_quantity: z
    .number("Stock quantity is Required")
    .min(0, "Stock quantity must be at least 0"),
  quantity_label: z.string().optional(),
  points_earned: z
    .number("Points earned is Required")
    .min(0, "Points earned must be at least 0"),
  category_id: z.string().min(1, "Category is required"),
  image_url: z.string("Image is required").min(1, "Image is required"),
  is_active: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  children: React.ReactNode;
  id?: string;
}

const getDefaultValues = (product?: any) => ({
  name_en: product?.name_en ?? "",
  name_fr: product?.name_fr ?? "",
  brand_id: product?.brand_id ?? "",
  category_id: product?.category_id ?? "",
  price: product?.price ?? undefined,
  quantity_label: product?.quantity_label ?? "",
  stock_quantity: product?.stock_quantity ?? undefined,
  points_earned: product?.points_earned ?? undefined,
  image_url: product?.image_url ?? "",
  is_active: product?.is_active ?? true,
});

export function ProductForm({ children, id }: ProductFormProps) {
  const [open, setOpen] = useState(false);

  const { data: productData } = useProduct(id, { enabled: !!id && open });
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const { data: categories } = useAllCategories();
  const { data: brands } = useAllBrands();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: getDefaultValues(productData)
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = form;

  useEffect(() => {
    if (productData && open) {
      reset(getDefaultValues(productData))
    }
  }, [productData, open, reset])


  const onSubmit = (values: ProductFormValues) => {
    try {
      if (id) {
        updateProduct.mutate(
          { id, updates: values as any },
          {
            onSuccess: () => {
              setOpen(false);
              reset();
            },
            onError: (error) => {
              alert(`Error updating product: ${error.message}`);
            },
          }
        );
      } else {
        createProduct.mutate(values as ProductInsert, {
          onSuccess: () => {
            setOpen(false);
            reset();
          },
          onError: (error) => {
            alert(`Error creating product: ${error.message}`);
          },
        });
      }
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Product" : "Create Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-6">
          <div>
            <FieldLabel htmlFor="name_en">Name (English)</FieldLabel>
            <Input {...register("name_en")} placeholder="Product name" />
            {errors.name_en && (
              <p className="text-xs text-red-600 mt-1">
                {errors.name_en.message}
              </p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="name_fr">Name (French)</FieldLabel>
            <Input {...register("name_fr")} placeholder="Nom du produit" />
            {errors.name_fr && (
              <p className="text-xs text-red-600 mt-1">
                {errors.name_fr.message}
              </p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="quantity_label">Quantity Label</FieldLabel>
            <Input
              {...register("quantity_label")}
              placeholder="e.g., 200g, 2X200g, 1kg"
            />
            {errors.quantity_label && (
              <p className="text-xs text-red-600 mt-1">
                {errors.quantity_label.message}
              </p>
            )}
          </div>
          <div>
            <SingleFileUpload
              value={watch("image_url")}
              onChange={(url) => setValue("image_url", url || "", { shouldValidate: true })}
              accept="image/*"
              label="Product Image"
              bucket="images"
              folder="product"
              error={errors.image_url?.message}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <Select
                value={watch("category_id")}
                onValueChange={(value) => setValue("category_id", value , { shouldValidate: true })}
              >
                <SelectTrigger className="w-full" data-testid="category-select">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category_id && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.category_id.message}
                </p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="brand">Brand</FieldLabel>
              <Select
                value={watch("brand_id")}
                onValueChange={(value) => setValue("brand_id", value , { shouldValidate: true })}
              >
                <SelectTrigger className="w-full" data-testid="brand-select">
                  <SelectValue placeholder="Select a brand" />
                </SelectTrigger>
                <SelectContent>
                  {brands?.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id.toString()}>
                      {brand.name_en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.brand_id && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.brand_id.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="price">Price</FieldLabel>
              <Input
                type="number"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.price.message}
                </p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="stock_quantity">Stock</FieldLabel>
              <Input
                type="number"
                {...register("stock_quantity", { valueAsNumber: true })}
                placeholder="0"
              />
              {errors.stock_quantity && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.stock_quantity.message}
                </p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="points_earned">Points</FieldLabel>
              <Input
                type="number"
                {...register("points_earned", { valueAsNumber: true })}
                placeholder="0"
              />
              {errors.points_earned && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.points_earned.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="is_active"
              data-testid="is_active-checkbox"
              checked={watch("is_active")}
              onCheckedChange={(checked) => {
                setValue("is_active", checked === true, {
                  shouldDirty: true,
                  shouldTouch: true,
                });
              }}
            />
            <FieldLabel htmlFor="is_active">Active</FieldLabel>
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createProduct.isPending}>
              {id ? "Edit Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
