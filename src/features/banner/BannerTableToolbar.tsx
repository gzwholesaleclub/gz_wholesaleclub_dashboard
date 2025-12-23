import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface BannerTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function BannerTableToolbar({
  onRefetch,
  isLoading = false,
}: BannerTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search banners..."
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
        value={params.get("sort") || "created_at-desc"}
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
          <SelectItem value="created_at-desc">Newest</SelectItem>
          <SelectItem value="created_at-asc">Oldest</SelectItem>
          <SelectItem value="title-asc">Title (A-Z)</SelectItem>
          <SelectItem value="title-desc">Title (Z-A)</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />}
    </div>
  );
}
