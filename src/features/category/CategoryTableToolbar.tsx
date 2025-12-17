// components/CategoryTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSearchParams } from "react-router";

export function CategoryTableToolbar() {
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

      <Button
        variant="outline"
        onClick={() =>
          setParams((prev) => {
            prev.set("sort", "name_en-asc");
            return prev;
          })
        }
      >
        Name ↑
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams((prev) => {
            prev.set("sort", "name_en-desc");
            return prev;
          })
        }
      >
        Name ↓
      </Button>
    </div>
  );
}
