import { useState, useEffect, useRef } from "react";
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
import { useProductWithInventory, useUpsertProductWithInventory } from "./useProducts";
import { useAllCategories } from "../category/useCategories";
import { useAllBrands } from "../brand/useBrands";
import { useAllTaxes } from "../tax/useTaxes";
import { useAllPickupLocations } from "../pickup_location/usePickupLocations";
import { FieldLabel } from "@/components/ui/field";
import ProductImagesUpload from "./ProductImagesUpload";
import { deleteUnusedProductImages, MAX_PRODUCT_IMAGES } from "./productImages";
import { Plus, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";



const productFormSchema = z.object({
  name_en: z
    .string()
    .min(1, "Product name is required")
    .min(2, "Product name must be at least 2 characters"),
  name_fr: z.string().min(1, "Product name is required").min(2, "Product name must be at least 2 characters"),
  brand_id: z.string().min(1, "Brand is required"),
  quantity_label: z.string().optional(),
  category_id: z.string().min(1, "Category is required"),
  image_urls: z.array(z.string()).min(1, "At least one image is required").max(MAX_PRODUCT_IMAGES),
  tax_id: z.string().optional().nullable(),
  is_active: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  children: React.ReactNode;
  id?: string;
}

// Cover image first, then the additional images in order
const getSavedImages = (product?: any): string[] => [
  ...(product?.image_url ? [product.image_url] : []),
  ...[...(product?.product_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((image) => image.image_url),
];

const getDefaultValues = (product?: any) => ({
  name_en: product?.name_en ?? "",
  name_fr: product?.name_fr ?? "",
  brand_id: product?.brand_id ?? "",
  category_id: product?.category_id ?? "",
  quantity_label: product?.quantity_label ?? "",
  points_earned: product?.points_earned ?? undefined,
  image_urls: getSavedImages(product),
  tax_id: product?.tax_id ?? null,
  is_active: product?.is_active ?? true,
});

export function ProductForm({ children, id }: ProductFormProps) {
  const [open, setOpen] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  // Files uploaded since the last save
  const sessionUploads = useRef<string[]>([]);

  const { data: productData } = useProductWithInventory(id, { enabled: !!id && open });
  const upsertProductWithInventory = useUpsertProductWithInventory();
  const { data: categories } = useAllCategories();
  const { data: brands } = useAllBrands();
  const { data: taxes } = useAllTaxes();
  const { data: pickupLocations } = useAllPickupLocations();

  // Local state for inventory management (especially for new products)
  const [localInventory, setLocalInventory] = useState<{
    pickup_location_id: string;
    stock_quantity: number | null;
    price: number;
    stock_mode: "tracked" | "in_stock" | "out_stock";
    name: string;
    points_earned: number;
  }[]>([]);
  const [newLocationId, setNewLocationId] = useState<string>("");
  const [newStockQuantity, setNewStockQuantity] = useState<number>(1);
  const [newPrice, setNewPrice] = useState<number>(0);
  const [newPointsEarned, setNewPointsEarned] = useState<number>(0);
  const [newStockMode, setNewStockMode] = useState<"tracked" | "in_stock" | "out_stock">("tracked");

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
    getValues,
  } = form;

  const handleOpenChange = (next: boolean) => {
    // Closing mid-save could delete files that are being saved
    if (!next && upsertProductWithInventory.isPending) return;

    if (!next) {
      const discarded = sessionUploads.current;
      sessionUploads.current = [];
      setValue("image_urls", getValues("image_urls").filter((url) => !discarded.includes(url)));
      void deleteUnusedProductImages(discarded);
    }
    setOpen(next);
  };

  useEffect(() => {
    if (productData && open) {
      reset(getDefaultValues(productData));
      if (productData.product_inventory) {
        setLocalInventory((productData.product_inventory as any[]).map(item => ({
          pickup_location_id: item.pickup_location_id,
          stock_quantity: item.stock_quantity,
          price: item.price ?? 0,
          stock_mode: item.stock_mode || "tracked",
          name: item.pickup_locations.name,
          points_earned: item.points_earned ?? 0
        })));
      }
    } else {
      setLocalInventory([]);
    }
  }, [productData, open, reset]);

  const handleAddInventory = () => {
    if (!newLocationId) return;
    
    // 🛡️ Validation: Tracked stock must be >= 1
    if (newStockMode === "tracked" && newStockQuantity < 1) {
      toast.error("Tracked stock quantity must be at least 1");
      return;
    }

    const location = pickupLocations?.find(l => l.id === newLocationId);
    if (!location) return;

    const existing = localInventory.find(item => item.pickup_location_id === newLocationId);
    if (existing) {
      setLocalInventory(localInventory.map(item =>
        item.pickup_location_id === newLocationId
          ? {
              ...item,
              stock_quantity: newStockMode === "tracked" ? (item.stock_quantity || 0) + newStockQuantity : null,
              price: newPrice,
              stock_mode: newStockMode,
              points_earned: newPointsEarned
            }
          : item
      ));
    } else {
      setLocalInventory([...localInventory, {
        pickup_location_id: newLocationId,
        stock_quantity: newStockMode === "tracked" ? newStockQuantity : null,
        price: newPrice,
        stock_mode: newStockMode,
        name: location.name,
        points_earned: newPointsEarned
      }]);
    }

    setNewLocationId("");
    setNewStockQuantity(1); // 🆕 Reset to 1
    setNewPrice(0);
    setNewPointsEarned(0);
    setNewStockMode("tracked");
  };

  const handleUpdateInventoryField = (locationId: string, field: string, value: any) => {
    // 🛡️ Validation: Enforce min 1 for tracked stock updates
    if (field === "stock_quantity") {
      const item = localInventory.find(i => i.pickup_location_id === locationId);
      if (item?.stock_mode === "tracked" && value < 1) {
        toast.error("Tracked stock quantity must be at least 1");
        return;
      }
    }

    setLocalInventory(localInventory.map(item => {
      if (item.pickup_location_id === locationId) {
        const updatedItem = { ...item, [field]: value };
        
        // 🛡️ Logic: If mode changed to non-tracked, set stock to null
        if (field === "stock_mode" && value !== "tracked") {
          updatedItem.stock_quantity = null;
        }
        
        return updatedItem;
      }
      return item;
    }));
  };

  const handleRemoveInventory = (locationId: string) => {
    setLocalInventory(localInventory.filter(item => item.pickup_location_id !== locationId));
  };


  const onSubmit = async (values: ProductFormValues) => {
    try {
      await upsertProductWithInventory.mutateAsync({
        p_id: id,
        p_name_en: values.name_en,
        p_name_fr: values.name_fr,
        p_brand_id: values.brand_id,
        p_category_id: values.category_id,
        p_quantity_label: values.quantity_label,
        p_image_url: values.image_urls[0],
        p_gallery_urls: values.image_urls.slice(1),
        p_tax_id: values.tax_id,
        p_is_active: values.is_active,
        p_inventory: localInventory.map(item => ({
          pickup_location_id: item.pickup_location_id,
          stock_quantity: item.stock_mode === "tracked" ? item.stock_quantity : null,
          price: item.price,
          stock_mode: item.stock_mode,
          points_earned: item.points_earned
        }))
      });

      // Only now is it safe to delete files the product no longer uses
      const replaced = [...getSavedImages(productData), ...sessionUploads.current]
        .filter((url) => !values.image_urls.includes(url));
      sessionUploads.current = [];
      void deleteUnusedProductImages(replaced);

      setOpen(false);
      reset();
    } catch (error: any) {
      console.error("Error saving product:", error);
      alert(`Error saving product: ${error.message}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{id ? "Edit Product" : "Create Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4 max-h-[80vh] overflow-y-auto px-1">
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
          <ProductImagesUpload
            value={watch("image_urls")}
            onChange={(urls) => setValue("image_urls", urls, { shouldValidate: true })}
            onUploaded={(urls) => {
              sessionUploads.current.push(...urls);
              setValue("image_urls", [...getValues("image_urls"), ...urls], { shouldValidate: true });
            }}
            onUploadingChange={setUploadingImages}
            error={errors.image_urls?.message}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <Select
                value={watch("category_id")}
                onValueChange={(value) => setValue("category_id", value, { shouldValidate: true })}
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
                onValueChange={(value) => setValue("brand_id", value, { shouldValidate: true })}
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



          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="tax_id">Tax</FieldLabel>
              <Select
                value={watch("tax_id") || "none"}
                onValueChange={(value) => setValue("tax_id", value === "none" ? null : value, { shouldValidate: true })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select tax" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {taxes?.map((tax) => (
                    <SelectItem key={tax.id} value={tax.id}>
                      {tax.name} ({tax.percentage}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="quantity_label">Quantity Label</FieldLabel>
              <Input
                {...register("quantity_label")}
                placeholder="200g, 1kg"
              />
              {errors.quantity_label && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.quantity_label.message}
                </p>
              )}
            </div>
          </div>

          {/* Location Inventory Section */}
          <div className="space-y-4 pt-6 mt-2 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 tracking-tight">Location Inventory</h3>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {localInventory.length} {localInventory.length === 1 ? 'Location' : 'Locations'}
              </span>
            </div>

            <div className="flex flex-col p-4 bg-gray-50/50 border border-gray-100 rounded-2xl ring-1 ring-inset ring-gray-900/[0.02] space-y-3">
              <div className="grid grid-cols-[1.5fr_1fr_auto] gap-2 items-end">
                <div className="space-y-1 min-w-0">
                  <FieldLabel htmlFor="new_location" className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Location</FieldLabel>
                  <Select
                    value={newLocationId}
                    onValueChange={setNewLocationId}
                  >
                    <SelectTrigger className="w-full text-xs bg-white border-gray-200 rounded-xl shadow-none focus:ring-2 focus:ring-blue-100 transition-all">
                      <div className="truncate text-left">
                        <SelectValue placeholder="Select location..." />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      {pickupLocations?.filter(l => !localInventory.find(li => li.pickup_location_id === l.id)).map((location) => (
                        <SelectItem key={location.id} value={location.id} className="text-xs rounded-lg">
                          {location.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <FieldLabel htmlFor="new_stock_mode" className="text-[9px] text-gray-400 font-bold uppercase tracking-widest px-1">Stock Mode</FieldLabel>
                  <Select
                    value={newStockMode}
                    onValueChange={(val: any) => setNewStockMode(val)}
                  >
                    <SelectTrigger className="h-9 text-xs bg-white border-gray-200 rounded-xl shadow-none focus:ring-2 focus:ring-blue-100 transition-all">
                      <SelectValue placeholder="Mode" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-gray-100 shadow-xl">
                      <SelectItem value="tracked" className="text-xs">Tracked</SelectItem>
                      <SelectItem value="in_stock" className="text-xs">In Stock</SelectItem>
                      <SelectItem value="out_stock" className="text-xs">Out Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="button"
                  size="icon"
                  className="h-9 w-9 bg-gray-900 hover:bg-gray-800 text-white rounded-xl shadow-lg shadow-gray-200 transition-all active:scale-95 disabled:opacity-30 disabled:grayscale ml-1 self-end"
                  onClick={handleAddInventory}
                  disabled={!newLocationId}
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </div>

              <div className={`grid ${newStockMode === "tracked" ? "grid-cols-3" : "grid-cols-2"} gap-2 items-end`}>
                <div className="space-y-1.5">
                  <FieldLabel htmlFor="new_price" className="text-[9px] text-gray-400 font-bold uppercase tracking-widest px-1">Price</FieldLabel>
                  <div className="relative">
                    <Input
                      type="number"
                      step="0.01"
                      className="h-9 w-full p-3 text-xs bg-white border-gray-200 rounded-xl shadow-none focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                      value={newPrice}
                      onChange={(e) => setNewPrice(parseFloat(e.target.value))}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="new_points" className="text-[9px] text-gray-400 font-bold uppercase tracking-widest px-1">Points</FieldLabel>
                  <div className="relative">
                    <Input
                      type="number"
                      className="h-9 w-full p-3 text-xs bg-white border-gray-200 rounded-xl shadow-none focus:ring-2 focus:ring-blue-100 transition-all font-bold"
                      value={newPointsEarned}
                      onChange={(e) => setNewPointsEarned(parseInt(e.target.value))}
                      placeholder="0"
                    />
                  </div>
                </div>

                {newStockMode === "tracked" && (
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="new_stock" className="text-[9px] text-gray-400 font-bold uppercase tracking-widest px-1">Stock</FieldLabel>
                    <div className="relative">
                      <Input
                        type="number"
                        disabled={newStockMode !== "tracked"}
                        min={1} // 🆕 Helper
                        className="h-9 w-full p-3 text-xs bg-white border-gray-200 rounded-xl shadow-none focus:ring-2 focus:ring-blue-100 transition-all font-bold disabled:bg-gray-100"
                        value={newStockQuantity}
                        onChange={(e) => setNewStockQuantity(parseInt(e.target.value))}
                        placeholder="0"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5 pr-1">
              {localInventory.length > 0 ? (
                localInventory.map((item) => (
                  <div key={item.pickup_location_id} className="flex flex-col group p-4 bg-white border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-md hover:shadow-blue-500/5 transition-all duration-300 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-gray-800 truncate" title={item.name}>{item.name}</span>
                        <span className="text-[10px] text-gray-400 font-medium uppercase tracking-tight">{item.stock_mode.replace('_', ' ')}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        onClick={() => handleRemoveInventory(item.pickup_location_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <FieldLabel className="text-[9px] uppercase tracking-wider text-gray-400 px-1">Stock Mode</FieldLabel>
                        <Select
                          value={item.stock_mode}
                          onValueChange={(val: any) => handleUpdateInventoryField(item.pickup_location_id, "stock_mode", val)}
                        >
                          <SelectTrigger className="h-9 text-xs border-gray-100 bg-gray-50/50 rounded-xl focus:ring-2 focus:ring-blue-50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-gray-100">
                            <SelectItem value="tracked" className="text-xs">Tracked</SelectItem>
                            <SelectItem value="in_stock" className="text-xs">In Stock</SelectItem>
                            <SelectItem value="out_stock" className="text-xs">Out Stock</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <FieldLabel className="text-[9px] uppercase tracking-wider text-gray-400 px-1">Price</FieldLabel>
                        <div className="relative">
                          <Input
                            type="number"
                            step="0.01"
                            className="h-9 w-full p-3 text-xs font-bold bg-gray-50/50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all"
                            value={item.price}
                            onChange={(e) => handleUpdateInventoryField(item.pickup_location_id, "price", parseFloat(e.target.value))}
                          />
                        </div>
                      </div>
                    </div>

                    <div className={`grid ${item.stock_mode === "tracked" ? "grid-cols-2" : "grid-cols-1"} gap-2 items-end`}>
                      <div className="space-y-1">
                        <FieldLabel className="text-[9px] uppercase tracking-wider text-gray-400 px-1">Points</FieldLabel>
                        <div className="relative">
                          <Input
                            type="number"
                            className="h-9 w-full p-3 text-xs font-bold bg-gray-50/50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all"
                            value={item.points_earned}
                            onChange={(e) => handleUpdateInventoryField(item.pickup_location_id, "points_earned", parseInt(e.target.value))}
                          />
                        </div>
                      </div>

                      {item.stock_mode === "tracked" && (
                        <div className="space-y-1">
                          <FieldLabel className="text-[9px] uppercase tracking-wider text-gray-400 px-1">Stock</FieldLabel>
                          <div className="relative">
                            <Input
                              type="number"
                              min={1} // 🆕 Explicit min
                              className="h-9 w-full p-3 text-xs font-bold bg-gray-50/50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all"
                              value={item.stock_quantity ?? 0}
                              onChange={(e) => handleUpdateInventoryField(item.pickup_location_id, "stock_quantity", parseInt(e.target.value))}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200 space-y-2">
                  <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-gray-100">
                    <Plus className="h-5 w-5 text-gray-300" />
                  </div>
                  <p className="text-[11px] font-medium text-gray-400">Add a location to start managing inventory</p>
                </div>
              )}
            </div>

            <Separator className="bg-gray-50" />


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
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={upsertProductWithInventory.isPending || uploadingImages}>
              {id ? "Edit Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
