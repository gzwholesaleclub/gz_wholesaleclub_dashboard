// components/CustomerTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSearchParams } from "react-router";

export function CustomerTableToolbar() {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search customers by membership ID..."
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
          <SelectItem value="pending_payment">Pending Payment</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="expired">Expired</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "membership_id-asc");
            return prev;
          })
        }
      >
        ID ↑
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "membership_id-desc");
            return prev;
          })
        }
      >
        ID ↓
      </Button>

      <Button
        variant="outline"
        onClick={() =>
          setParams(prev => {
            prev.set("sort", "total_points-desc");
            return prev;
          })
        }
      >
        Points ↓
      </Button>
    </div>
  );
}
