import { useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { Plus, ArrowLeft, Search } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { usePickupLocation } from "@/features/pickup_location/usePickupLocations";
import {
  useDeliveryZones,
  useSaveDeliveryZone,
  useDeleteDeliveryZone,
  type ZonePolygon,
} from "@/features/delivery_zone/useDeliveryZones";
import { DeliveryZoneMap } from "@/features/delivery_zone/DeliveryZoneMap";
import { colorFor } from "@/features/delivery_zone/zoneColors";
import { DeliveryZoneForm, type ZoneFormValues } from "@/features/delivery_zone/DeliveryZoneForm";

const DEFAULT_CENTER: [number, number] = [43.65, -79.38]; // Toronto-ish fallback

const DeliveryZonesPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: location } = usePickupLocation(id);
  const { data: zones = [] } = useDeliveryZones(id);
  const save = useSaveDeliveryZone();
  const remove = useDeleteDeliveryZone(id ?? "");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ZonePolygon | null>(null);
  const [flyTo, setFlyTo] = useState<[number, number] | null>(null);
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const selectedZone = zones.find((z) => z.id === selectedId) ?? null;
  const center: [number, number] =
    location?.center_lat != null && location?.center_lng != null
      ? [location.center_lat, location.center_lng]
      : zones[0]
      ? [zones[0].geojson.coordinates[0][0][1], zones[0].geojson.coordinates[0][0][0]]
      : DEFAULT_CENTER;

  const select = (zoneId: string | null) => {
    setSelectedId(zoneId);
    setDraft(zones.find((z) => z.id === zoneId)?.geojson ?? null);
  };

  const onSubmit = (v: ZoneFormValues) => {
    if (!id || !draft) return;
    save.mutate(
      {
        id: selectedZone?.id ?? null,
        location_id: id,
        name: v.name,
        name_fr: v.name_fr || null,
        geojson: draft,
        delivery_fee: v.delivery_fee,
        min_order_amount: v.min_order_amount,
        free_delivery_above: v.free_delivery_above,
        est_minutes_min: v.est_minutes_min,
        est_minutes_max: v.est_minutes_max,
        is_active: v.is_active,
      },
      {
        onSuccess: () => {
          toast.success("Delivery zone saved");
          select(null);
        },
        onError: (e) => toast.error(e.message),
      }
    );
  };

  const doSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(search)}`
      );
      const [hit] = await res.json();
      if (hit) setFlyTo([Number(hit.lat), Number(hit.lon)]);
      else toast.error("Place not found");
    } catch {
      toast.error("Search failed");
    }
  };

  return (
    <>
      <SiteHeader title={`Delivery Zones${location ? ` · ${location.name}` : ""}`} />
      <div className="flex flex-col gap-4 px-4 py-4 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard/pickup-locations"><ArrowLeft className="h-4 w-4 mr-1" />Back to locations</Link>
          </Button>
          <form onSubmit={doSearch} className="flex gap-2">
            <Input placeholder="Search an address on the map" value={search} onChange={(e) => setSearch(e.target.value)} className="w-72" />
            <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
          </form>
        </div>

        {location && !location.delivery_enabled && (
          <p className="text-sm text-amber-700">
            Delivery is currently disabled for this location. Enable it in the location settings for these zones to take effect.
          </p>
        )}

        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <DeliveryZoneMap
            zones={zones}
            selectedId={selectedId}
            draft={draft}
            center={center}
            flyTo={flyTo}
            onSelect={select}
            onPolygonChange={setDraft}
          />

          <div className="space-y-3">
            {selectedId ? (
              <DeliveryZoneForm
                zone={selectedZone}
                hasPolygon={!!draft}
                saving={save.isPending}
                onSubmit={onSubmit}
                onCancel={() => select(null)}
                onDelete={selectedZone ? () => setConfirmDelete(true) : undefined}
              />
            ) : (
              <>
                <Button onClick={() => select("new")} className="w-full"><Plus className="h-4 w-4 mr-1" />Add zone</Button>
                {zones.length === 0 && <p className="text-sm text-muted-foreground">No delivery zones yet.</p>}
                <ul className="space-y-2">
                  {zones.map((z, i) => (
                    <li key={z.id}>
                      <button
                        className="w-full rounded-md border p-3 text-left hover:bg-muted"
                        onClick={() => select(z.id)}
                      >
                        <div className="flex items-center gap-2 font-medium">
                          <span className="h-3 w-3 rounded-full" style={{ background: colorFor(i) }} />
                          {z.name}{!z.is_active && <span className="text-xs text-muted-foreground">(inactive)</span>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Fee {z.delivery_fee} · Min {z.min_order_amount}
                          {z.free_delivery_above != null && ` · Free above ${z.free_delivery_above}`}
                          {z.est_minutes_min != null && ` · ${z.est_minutes_min}${z.est_minutes_max ? `-${z.est_minutes_max}` : "+"} min`}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete delivery zone"
        description="Customers in this area will no longer be able to order delivery from this location. Existing orders are not affected."
        onConfirm={() => {
          if (selectedZone)
            remove.mutate(selectedZone.id, {
              onSuccess: () => { setConfirmDelete(false); select(null); },
              onError: (e) => toast.error(e.message),
            });
        }}
      />
    </>
  );
};

export default DeliveryZonesPage;
