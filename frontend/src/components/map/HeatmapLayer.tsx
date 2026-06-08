"use client";

import { Source, Layer } from "react-map-gl";
import type { LayerProps } from "react-map-gl";
import { CROWD_POINTS } from "@/lib/venue-geojson";

interface HeatmapLayerProps {
  visible: boolean;
}

export function HeatmapLayer({ visible }: HeatmapLayerProps) {
  if (!visible) return null;

  const heatmapLayer: LayerProps = {
    id: "crowd-heatmap",
    type: "heatmap",
    paint: {
      "heatmap-weight": ["interpolate", ["linear"], ["get", "intensity"], 0, 0, 1, 1],
      "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 14, 1, 18, 2.5],
      "heatmap-color": [
        "interpolate",
        ["linear"],
        ["heatmap-density"],
        0,   "rgba(0,0,0,0)",
        0.2, "rgba(0,150,255,0.5)",
        0.4, "rgba(0,220,150,0.7)",
        0.6, "rgba(255,220,0,0.8)",
        0.8, "rgba(255,120,0,0.9)",
        1.0, "rgba(255,40,40,1)",
      ],
      "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 14, 20, 18, 50],
      "heatmap-opacity": 0.75,
    },
  };

  return (
    <Source id="crowd-heatmap" type="geojson" data={CROWD_POINTS}>
      <Layer {...heatmapLayer} />
    </Source>
  );
}
