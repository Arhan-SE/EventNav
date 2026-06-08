"use client";

// This component is ALWAYS dynamically imported with { ssr: false }.
// It is never rendered on the server — mapbox-gl is browser-only.

import { useEffect } from "react";
import Map from "react-map-gl";

import { useMapbox } from "@/hooks/useMapbox";
import { useTheme } from "@/hooks/useTheme";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import { VenueLayer } from "@/components/map/VenueLayer";
import { HeatmapLayer } from "@/components/map/HeatmapLayer";
import { RouteLayer } from "@/components/map/RouteLayer";
import { FriendMarkers } from "@/components/map/FriendMarkers";
import { UserLocationMarker } from "@/components/map/UserLocationMarker";

import type { FeatureCollection, LineString } from "geojson";

interface MapboxMapProps {
  isNavigating: boolean;
  activeLayer: string;
  routeGeojson?: FeatureCollection<LineString>;
  userLat?: number;
  userLng?: number;
  onLoad?: () => void;
}

export default function MapboxMap({
  isNavigating,
  activeLayer,
  routeGeojson,
  userLat,
  userLng,
  onLoad,
}: MapboxMapProps) {
  const { isGlow, isLight } = useTheme();
  const { mapStyle, mapRef, initialViewState, onMapLoad } = useMapbox();

  const glowFilter = isGlow ? "hue-rotate(220deg) saturate(1.4) brightness(0.85)" : undefined;

  useEffect(() => {
    if (isNavigating && mapRef.current) {
      mapRef.current.flyTo({
        center: [initialViewState.longitude - 0.002, initialViewState.latitude + 0.0015],
        zoom: 17.5,
        pitch: 50,
        duration: 1000,
      });
    }
  }, [isNavigating, mapRef, initialViewState]);

  // Fly to user GPS position when available
  useEffect(() => {
    if (userLat && userLng && mapRef.current && !isNavigating) {
      mapRef.current.flyTo({ center: [userLng, userLat], zoom: 18, duration: 800 });
    }
  }, [userLat, userLng, mapRef, isNavigating]);

  return (
    <div
      className="absolute inset-0"
      style={{ filter: glowFilter, transition: "filter 0.6s ease" }}
    >
      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle={mapStyle}
        initialViewState={initialViewState}
        style={{ width: "100%", height: "100%" }}
        onLoad={() => { onMapLoad(); onLoad?.(); }}
        attributionControl={false}
        logoPosition="bottom-right"
        pitchWithRotate
        touchPitch
      >
        <VenueLayer isGlow={isGlow} isLight={isLight} />
        <HeatmapLayer visible={activeLayer === "heatmap"} />
        <RouteLayer visible={isNavigating} isGlow={isGlow} geojson={routeGeojson} />
        <FriendMarkers isGlow={isGlow} />
        <UserLocationMarker isGlow={isGlow} lat={userLat} lng={userLng} />
      </Map>
    </div>
  );
}
