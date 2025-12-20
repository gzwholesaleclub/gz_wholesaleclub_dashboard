// components/OrderTableToolbar.tsx
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefetchButton } from "@/components/ui/RefetchButton";
import { useSearchParams } from "react-router";
import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAllPickupLocations } from "../pickup_location/usePickupLocations";
import { cn } from "@/lib/utils";

interface OrderTableToolbarProps {
  onRefetch?: () => Promise<any>;
  isLoading?: boolean;
}

export function OrderTableToolbar({ onRefetch, isLoading = false }: OrderTableToolbarProps) {
  const [params, setParams] = useSearchParams();
  const [pickupLocationComboboxOpen, setPickupLocationComboboxOpen] = useState(false);
  const { data: pickupLocations } = useAllPickupLocations();

  return (
    <div className="flex items-center gap-2 mb-4">
      <Input
        placeholder="Search orders..."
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
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="confirmed_by_agent">Confirmed</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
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
          <SelectItem value="created_at-asc">Created (Earliest)</SelectItem>
          <SelectItem value="created_at-desc">Created (Latest)</SelectItem>
          <SelectItem value="total_amount-asc">Amount (Low to High)</SelectItem>
          <SelectItem value="total_amount-desc">Amount (High to Low)</SelectItem>
          <SelectItem value="total_points_redeemed-asc">Points (Low to High)</SelectItem>
          <SelectItem value="total_points_redeemed-desc">Points (High to Low)</SelectItem>
        </SelectContent>
      </Select>

      <Popover open={pickupLocationComboboxOpen} onOpenChange={setPickupLocationComboboxOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={pickupLocationComboboxOpen}
            className="w-[200px] justify-between"
          >
            {params.get("pickup_location_id")
              ? pickupLocations?.find((location) => location.id.toString() === params.get("pickup_location_id"))?.name
              : "All Locations"}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0">
          <Command>
            <CommandInput placeholder="Search location..." />
            <CommandList>
              <CommandEmpty>No location found.</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value="all"
                  onSelect={() => {
                    setParams(prev => {
                      prev.delete("pickup_location_id");
                      prev.set("page", "1");
                      return prev;
                    });
                    setPickupLocationComboboxOpen(false);
                  }}
                >
                  All Locations
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      !params.get("pickup_location_id") ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
                {pickupLocations?.map((location) => (
                  <CommandItem
                    key={location.id}
                    value={location.name || ""}
                    onSelect={() => {
                      setParams(prev => {
                        prev.set("pickup_location_id", location.id.toString());
                        prev.set("page", "1");
                        return prev;
                      });
                      setPickupLocationComboboxOpen(false);
                    }}
                  >
                    {location.name}
                    <Check
                      className={cn(
                        "ml-auto h-4 w-4",
                        params.get("pickup_location_id") === location.id.toString() ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {onRefetch && (
        <RefetchButton onRefetch={onRefetch} isLoading={isLoading} />
      )}
    </div>
  );
}
