// components/PointTransactionPagination.tsx
import { Button } from "@/components/ui/button";
import { useSearchParams } from "react-router";

export function PointTransactionPagination({
  totalCount,
  pageSize,
}: {
  totalCount: number;
  pageSize: number;
}) {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") ?? 1);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="flex justify-end gap-2 mt-4">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() =>
          setParams(prev => {
            prev.set("page", String(page - 1));
            return prev;
          })
        }
      >
        Previous
      </Button>

      <span className="px-2 py-1 text-sm">
        Page {page} of {totalPages}
      </span>

      <Button
        variant="outline"
        disabled={page >= totalPages}
        onClick={() =>
          setParams(prev => {
            prev.set("page", String(page + 1));
            return prev;
          })
        }
      >
        Next
      </Button>
    </div>
  );
}
