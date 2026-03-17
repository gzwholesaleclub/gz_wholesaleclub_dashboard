import { Input } from "@/components/ui/input";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSearchParams } from "react-router";

interface TaxTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function TaxTableToolbar({ onRefetch, isLoading = false }: TaxTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search taxes..."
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
        value={params.get("sort") || "name-asc"}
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
          <SelectItem value="name-asc">Name (A-Z)</SelectItem>
          <SelectItem value="name-desc">Name (Z-A)</SelectItem>
          <SelectItem value="percentage-asc">Percentage (Low-High)</SelectItem>
          <SelectItem value="percentage-desc">Percentage (High-Low)</SelectItem>
          <SelectItem value="created_at-asc">Created (Oldest)</SelectItem>
          <SelectItem value="created_at-desc">Created (Newest)</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
