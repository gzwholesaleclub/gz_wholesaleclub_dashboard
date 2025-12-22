import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";

interface MembershipPaymentTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function MembershipPaymentTableToolbar({ onRefetch, isLoading = false }: MembershipPaymentTableToolbarProps) {
  const [params, setParams] = useSearchParams();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search payments..."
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
          <SelectItem value="initiated">Initiated</SelectItem>
          <SelectItem value="success">Success</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
          <SelectItem value="refunded">Refunded</SelectItem>
        </SelectContent>
      </Select>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}