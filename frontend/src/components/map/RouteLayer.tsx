"use client";

import { Source, Layer } from "react-map-gl";
import type { LayerProps } from "react-map-gl";
import type { FeatureCollection, LineString } from "geojson";
import { INDOOR_ROUTE } from "@/lib/venue-geojson";

interface RouteLayerProps {
  visible: boolean;
  isGlow: boolean;
  geojson?: FeatureCollection<LineString>; // dynamic route; falls back to static INDOOR_ROUTE
}

export function RouteLayer({ visible, isGlow, geojson }: RouteLayerProps) {
  if (!visible) return null;

  const data = geojson ?? INDOOR_ROUTE;
  const accentColor = isGlow ? "#00D4FF" : "#3B82F6";
  const accentEnd = isGlow ? "#A855F7" : "#2563EB";

  const casingLayer: LayerProps = {
    id: "route-casing",
    type: "line",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": accentColor,
      "line-width": isGlow ? 16 : 0,
      "line-blur": 8,
      "line-opacity": isGlow ? 0.3 : 0,
    },
  };

  const routeLayer: LayerProps = {
    id: "route-line",
    type: "line",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": accentColor,
      "line-width": 5,
      "line-opacity": 0.95,
    },
  };

  return (
    <Source id="route" type="geojson" data={data as any} lineMetrics>
      <Layer {...casingLayer} />
      <Layer {...routeLayer} />
    </Source>
  );
}
