import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@geoman-io/leaflet-geoman-free";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";
import type { DeliveryZone, ZonePolygon } from "./useDeliveryZones";
import { colorFor } from "./zoneColors";

function toLatLngs(p: ZonePolygon): L.LatLngExpression[] {
  return p.coordinates[0].slice(0, -1).map(([lng, lat]) => [lat, lng] as [number, number]);
}

function layerToPolygon(layer: L.Polygon): ZonePolygon {
  const ring = (layer.getLatLngs()[0] as L.LatLng[]).map((p) => [p.lng, p.lat]);
  ring.push(ring[0]);
  return { type: "Polygon", coordinates: [ring] };
}

interface Props {
  zones: DeliveryZone[];
  selectedId: string | null; // "new" while drawing a new zone
  draft: ZonePolygon | null; // polygon of the zone being created / edited
  center: [number, number];
  flyTo?: [number, number] | null;
  onSelect: (id: string) => void;
  onPolygonChange: (polygon: ZonePolygon) => void;
}

function ZoneLayers({ zones, selectedId, draft, onSelect, onPolygonChange }: Omit<Props, "center" | "flyTo">) {
  const map = useMap();
  const groupRef = useRef<L.FeatureGroup>(L.featureGroup());
  const callbacks = useRef({ onSelect, onPolygonChange });
  callbacks.current = { onSelect, onPolygonChange };

  // (Re)build the zone layers
  useEffect(() => {
    const group = groupRef.current;
    group.addTo(map);
    group.clearLayers();
    zones.forEach((z, i) => {
      const selected = z.id === selectedId;
      const poly = L.polygon(toLatLngs(selected && draft ? draft : z.geojson), {
        color: colorFor(i),
        weight: selected ? 3 : 1.5,
        fillOpacity: selected ? 0.3 : 0.15,
        dashArray: z.is_active ? undefined : "6",
      });
      poly.bindTooltip(z.name, { sticky: true });
      poly.on("click", () => callbacks.current.onSelect(z.id));
      poly.addTo(group);
      if (selected) {
        poly.pm.enable({ allowSelfIntersection: false });
        poly.on("pm:edit", () => callbacks.current.onPolygonChange(layerToPolygon(poly)));
      }
    });
    if (selectedId === "new" && draft) {
      const poly = L.polygon(toLatLngs(draft), { color: "#ef4444", weight: 3, fillOpacity: 0.3 });
      poly.addTo(group);
      poly.pm.enable({ allowSelfIntersection: false });
      poly.on("pm:edit", () => callbacks.current.onPolygonChange(layerToPolygon(poly)));
    }
    return () => {
      group.clearLayers();
    };
    // draft is intentionally excluded: edits flow out via onPolygonChange; re-creating
    // layers on every vertex drag would break editing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zones, selectedId, map, draft === null]);

  // Drawing a new zone
  useEffect(() => {
    if (selectedId === "new" && draft === null) {
      map.pm.enableDraw("Polygon", { allowSelfIntersection: false });
    } else {
      map.pm.disableDraw();
    }
    const onCreate = (e: { layer: L.Layer }) => {
      const layer = e.layer as L.Polygon;
      callbacks.current.onPolygonChange(layerToPolygon(layer));
      map.removeLayer(layer); // re-rendered from `draft` so it stays editable
    };
    map.on("pm:create", onCreate as never);
    return () => {
      map.off("pm:create", onCreate as never);
      map.pm.disableDraw();
    };
  }, [selectedId, map, draft === null]);

  return null;
}

function FlyTo({ target }: { target?: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 14);
  }, [target, map]);
  return null;
}

export function DeliveryZoneMap({ center, flyTo, ...rest }: Props) {
  return (
    <MapContainer center={center} zoom={11} className="h-[560px] w-full rounded-md border z-0">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoneLayers {...rest} />
      <FlyTo target={flyTo} />
    </MapContainer>
  );
}
