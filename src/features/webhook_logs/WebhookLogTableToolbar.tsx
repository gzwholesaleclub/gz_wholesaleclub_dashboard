import { Input } from "@/components/ui/input";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface WebhookLogTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function WebhookLogTableToolbar({ onRefetch, isLoading = false }: WebhookLogTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search event types or Intent IDs..."
        defaultValue={params.get("search") ?? ""}
        onChange={(e) => {
          const value = e.target.value;
          setParams((prev) => {
            if (value) prev.set("search", value);
            else prev.delete("search");
            prev.set("page", "1");
            return prev;
          });
        }}
        className="max-w-sm flex-1"
      />

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
