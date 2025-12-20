// components/CategoryTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface CategoryTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function CategoryTableToolbar({ onRefetch, isLoading = false }: CategoryTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search categories..."
        defaultValue={params.get("search") ?? ""}
        onChange={(e) => {
          setParams((prev) => {
            prev.set("search", e.target.value);
            prev.set("page", "1");
            return prev;
          });
        }}
        className="max-w-sm flex-1"
      />

      <Select
        value={params.get("sort") || "name_en-asc"}
        onValueChange={(value) => {
          setParams((prev) => {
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
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
