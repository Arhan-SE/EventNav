"use client";

// Dynamically imported with { ssr: false } — browser-only.

import Map, { Marker } from "react-map-gl";
import { MAPBOX_TOKEN, VENUE_CENTER, VENUE_NAME } from "@/lib/mapbox";
import { useMapbox } from "@/hooks/useMapbox";
import { useTheme } from "@/hooks/useTheme";

export default function MiniMapboxMap() {
  const { mapStyle } = useMapbox();
  const { isGlow } = useTheme();

  const accentColor = isGlow ? "#00D4FF" : "#3B82F6";
  const glowFilter = isGlow ? "hue-rotate(220deg) saturate(1.3) brightness(0.8)" : undefined;

  return (
    <div
      className="absolute inset-0"
      style={{ filter: glowFilter, transition: "filter 0.6s ease" }}
    >
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle={mapStyle}
        initialViewState={{
          longitude: VENUE_CENTER[0],
          latitude: VENUE_CENTER[1],
          zoom: 15.5,
          pitch: 35,
          bearing: -5,
        }}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
        logoPosition="bottom-right"
        interactive={false} // locked — no drag/zoom in preview
        pitchWithRotate={false}
      >
        {/* Venue pin */}
        <Marker longitude={VENUE_CENTER[0]} latitude={VENUE_CENTER[1]} anchor="bottom">
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50% 50% 50% 0",
              transform: "rotate(-45deg)",
              background: isGlow
                ? "linear-gradient(135deg, #00D4FF, #A855F7)"
                : accentColor,
              border: "2px solid white",
              boxShadow: isGlow
                ? `0 0 16px ${accentColor}, 0 4px 12px rgba(0,0,0,0.4)`
                : "0 4px 12px rgba(0,0,0,0.35)",
            }}
            title={VENUE_NAME}
          />
        </Marker>
      </Map>
    </div>
  );
}
