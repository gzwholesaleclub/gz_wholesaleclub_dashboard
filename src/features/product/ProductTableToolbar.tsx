// components/ProductTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";
import { useAllCategories } from "../category/useCategories";

interface ProductTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function ProductTableToolbar({ onRefetch, isLoading = false }: ProductTableToolbarProps) {
  const [params, setParams] = useSearchParams();
  const { data: categories } = useAllCategories();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search products..."
        defaultValue={params.get("search") ?? ""}
        onChange={(e) => {
          setParams(prev => {
            prev.set("search", e.target.value);
            prev.set("page", "1");
            return prev;
          });
        }}
        className="max-w-sm flex-1"
      />

      <Select
        value={params.get("category") || "all"}
        onValueChange={(value) => {
          setParams(prev => {
            if (value === "all") {
              prev.delete("category");
            } else {
              prev.set("category", value);
            }
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {categories?.map((category) => (
            <SelectItem key={category.id} value={category.id.toString()}>
              {category.name_en}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={params.get("sort") || "name_en-asc"}
        onValueChange={(value) => {
          setParams(prev => {
            prev.set("sort", value);
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="name_en-asc">Name (A-Z)</SelectItem>
          <SelectItem value="name_en-desc">Name (Z-A)</SelectItem>
          <SelectItem value="created_at-asc">Created (Earliest)</SelectItem>
          <SelectItem value="created_at-desc">Created (Latest)</SelectItem>
          <SelectItem value="price-asc">Price (Low to High)</SelectItem>
          <SelectItem value="price-desc">Price (High to Low)</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
