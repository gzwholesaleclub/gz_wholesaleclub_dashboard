// components/CustomerTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface CustomerTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function CustomerTableToolbar({ onRefetch, isLoading = false }: CustomerTableToolbarProps) {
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

      <Select
        value={params.get("type") || "all"}
        onValueChange={(value) => {
          setParams(prev => {
            if (value === "all") {
              prev.delete("type");
            } else {
              prev.set("type", value);
            }
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="none">None</SelectItem>
          <SelectItem value="regular">Regular</SelectItem>
          <SelectItem value="silver_prepay">Silver Prepay</SelectItem>
          <SelectItem value="gold_prepay">Gold Prepay</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={params.get("phone") || "all"}
        onValueChange={(value) => {
          setParams(prev => {
            if (value === "all") {
              prev.delete("phone");
            } else {
              prev.set("phone", value);
            }
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Phones" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Phones</SelectItem>
          <SelectItem value="verified">Phone Verified</SelectItem>
          <SelectItem value="unverified">Phone Not Verified</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={params.get("sort") || "full_name-asc"}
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
          <SelectItem value="full_name-asc">Name (A-Z)</SelectItem>
          <SelectItem value="full_name-desc">Name (Z-A)</SelectItem>
          <SelectItem value="total_points-asc">Points (Low to High)</SelectItem>
          <SelectItem value="total_points-desc">Points (High to Low)</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={params.get("archived") === "1" ? "archived" : "active"}
        onValueChange={(value) => {
          setParams(prev => {
            if (value === "archived") {
              prev.set("archived", "1");
            } else {
              prev.delete("archived");
            }
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="active">Active Customers</SelectItem>
          <SelectItem value="archived">Archived Customers</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
