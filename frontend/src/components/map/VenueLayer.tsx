"use client";

import { Source, Layer } from "react-map-gl";
import type { LayerProps } from "react-map-gl";
import { VENUE_HALLS } from "@/lib/venue-geojson";

interface VenueLayerProps {
  isGlow: boolean;
  isLight: boolean;
}

export function VenueLayer({ isGlow, isLight }: VenueLayerProps) {
  const fillColor = isGlow ? "#0E2040" : isLight ? "#DBEAFE" : "#162338";
  const fillHighCrowd = isGlow ? "#1A0040" : isLight ? "#FEE2E2" : "#2D1B1B";
  const strokeColor = isGlow ? "#00D4FF" : isLight ? "#93C5FD" : "#1E3A5F";

  const fillLayer: LayerProps = {
    id: "venue-fill",
    type: "fill",
    paint: {
      "fill-color": [
        "interpolate",
        ["linear"],
        ["get", "crowd"],
        0,   fillColor,
        0.5, isGlow ? "#102038" : isLight ? "#EFF6FF" : "#1A2E44",
        0.8, isGlow ? "#200830" : isLight ? "#FEE2E2" : "#2A1A28",
        1.0, fillHighCrowd,
      ],
      "fill-opacity": isLight ? 0.85 : 0.9,
    },
  };

  const outlineLayer: LayerProps = {
    id: "venue-outline",
    type: "line",
    paint: {
      "line-color": strokeColor,
      "line-width": 1.5,
      "line-opacity": isGlow ? 0.6 : 0.4,
    },
  };

  const labelLayer: LayerProps = {
    id: "venue-labels",
    type: "symbol",
    layout: {
      "text-field": ["get", "name"],
      "text-font": ["DIN Pro Medium", "Arial Unicode MS Regular"],
      "text-size": 11,
      "text-anchor": "center",
      "text-allow-overlap": false,
    },
    paint: {
      "text-color": isLight ? "#1E3A5F" : "#CBD5E1",
      "text-halo-color": isLight ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.6)",
      "text-halo-width": 1,
    },
  };

  return (
    <Source id="venue" type="geojson" data={VENUE_HALLS}>
      <Layer {...fillLayer} />
      <Layer {...outlineLayer} />
      <Layer {...labelLayer} />
    </Source>
  );
}
