// components/PickupLocationTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface PickupLocationTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function PickupLocationTableToolbar({ onRefetch, isLoading = false }: PickupLocationTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search pickup locations..."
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

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "name-asc");
            return prev;
          })
        }
      >
        Name ↑
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "name-desc");
            return prev;
          })
        }
      >
        Name ↓
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "created_at-asc");
            return prev;
          })
        }
      >
        Created ↑
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "created_at-desc");
            return prev;
          })
        }
      >
        Created ↓
      </Button>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
