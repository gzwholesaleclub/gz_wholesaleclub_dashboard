import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface StripePaymentTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function StripePaymentTableToolbar({ onRefetch, isLoading = false }: StripePaymentTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <Input
        placeholder="Search by ID, Name or Order #..."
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
        className="max-w-sm flex-1 min-w-[240px]"
      />

      <Select
        value={params.get("payment_type") || "all"}
        onValueChange={(value) => {
          setParams((prev) => {
            if (value !== "all") prev.set("payment_type", value);
            else prev.delete("payment_type");
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="order">Order</SelectItem>
          <SelectItem value="membership">Membership</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={params.get("status") || "all"}
        onValueChange={(value) => {
          setParams((prev) => {
            if (value !== "all") prev.set("status", value);
            else prev.delete("status");
            prev.set("page", "1");
            return prev;
          });
        }}
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="success">Success</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="initiated">Initiated</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
