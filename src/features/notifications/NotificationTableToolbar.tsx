// components/CustomerTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface NotificationTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function NotificationTableToolbar({ onRefetch, isLoading = false }: NotificationTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search notifications..."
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
        value={params.get("status") || "all"}
        onValueChange={(value) => {
          setParams(prev => {
            if (value === "all") {
              prev.delete("status");
            } else {
              prev.set("status", value);
            }
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="read">Read</SelectItem>
          <SelectItem value="unread">Unread</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={params.get("sort") || "created_at-desc"}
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
          <SelectItem value="created_at-desc">Newest First</SelectItem>
          <SelectItem value="created_at-asc">Oldest First</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
