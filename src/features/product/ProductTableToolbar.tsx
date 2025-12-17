// components/ProductTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSearchParams } from "react-router";
import { useCategories } from "../category/useCategories";

export function ProductTableToolbar() {
  const [params, setParams] = useSearchParams();
  const { data: categories } = useCategories();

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
          {categories?.data?.map((category) => (
            <SelectItem key={category.id} value={category.id.toString()}>
              {category.name_en}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "price-asc");
            return prev;
          })
        }
      >
        Price ↑
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "price-desc");
            return prev;
          })
        }
      >
        Price ↓
      </Button>
    </div>
  );
}
