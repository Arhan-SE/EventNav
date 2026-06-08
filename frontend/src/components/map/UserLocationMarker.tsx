"use client";

import { Marker } from "react-map-gl";
import { VENUE_CENTER } from "@/lib/mapbox";

interface UserLocationMarkerProps {
  longitude?: number;
  latitude?: number;
  lat?: number;
  lng?: number;
  isGlow: boolean;
}

export function UserLocationMarker({
  longitude,
  latitude,
  lat,
  lng,
  isGlow,
}: UserLocationMarkerProps) {
  // Accept either lat/lng or latitude/longitude prop names; fall back to demo position
  const finalLng = lng ?? longitude ?? VENUE_CENTER[0];
  const finalLat = lat ?? latitude ?? VENUE_CENTER[1] - 0.0023;
  const color = isGlow ? "#00D4FF" : "#3B82F6";

  return (
    <Marker longitude={finalLng} latitude={finalLat} anchor="center">
      <div className="relative flex items-center justify-center">
        {/* Outer pulse ring — CSS animation via inline style keyframes */}
        <div
          style={{
            position: "absolute",
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: `${color}22`,
            animation: "userPulse 2s ease-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 26,
            height: 26,
            borderRadius: "50%",
            backgroundColor: `${color}33`,
          }}
        />
        {/* Core dot */}
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: color,
            border: "2.5px solid white",
            boxShadow: isGlow
              ? `0 0 16px ${color}, 0 2px 8px rgba(0,0,0,0.4)`
              : "0 2px 8px rgba(0,0,0,0.35)",
            zIndex: 1,
          }}
        />
      </div>

      {/* Inject keyframe animation once */}
      <style>{`
        @keyframes userPulse {
          0%   { transform: scale(0.8); opacity: 0.8; }
          70%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
    </Marker>
  );
}
