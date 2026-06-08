"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { MapRef } from "react-map-gl";
import { useTheme } from "@/hooks/useTheme";
import { getMapStyle, isMapboxConfigured, VENUE_CENTER, VENUE_ZOOM } from "@/lib/mapbox";
import { canLoadMap, recordMapLoad, getUsageStats } from "@/lib/mapbox-rate-limiter";

export interface MapboxState {
  mapStyle: string;
  isConfigured: boolean;
  isRateLimited: boolean;
  isReady: boolean; // configured AND not rate-limited
  usageStats: ReturnType<typeof getUsageStats> | null;
  mapRef: React.RefObject<MapRef>;
  initialViewState: {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  };
  onMapLoad: () => void;
  flyToVenueCenter: () => void;
}

export function useMapbox(): MapboxState {
  const { theme } = useTheme();
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const mapRef = useRef<MapRef>(null!);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [usageStats, setUsageStats] = useState<ReturnType<typeof getUsageStats> | null>(null);

  const isConfigured = isMapboxConfigured();

  useEffect(() => {
    if (!isConfigured) return;
    const allowed = canLoadMap();
    setIsRateLimited(!allowed);
    setUsageStats(getUsageStats());
  }, [isConfigured]);

  const onMapLoad = useCallback(() => {
    recordMapLoad();
    setUsageStats(getUsageStats());
  }, []);

  const flyToVenueCenter = useCallback(() => {
    mapRef.current?.flyTo({
      center: VENUE_CENTER,
      zoom: VENUE_ZOOM,
      duration: 1200,
      pitch: 45,
    });
  }, []);

  return {
    mapStyle: getMapStyle(theme),
    isConfigured,
    isRateLimited,
    isReady: isConfigured && !isRateLimited,
    usageStats,
    mapRef,
    initialViewState: {
      longitude: VENUE_CENTER[0],
      latitude: VENUE_CENTER[1],
      zoom: VENUE_ZOOM,
      pitch: 45,
      bearing: -10,
    },
    onMapLoad,
    flyToVenueCenter,
  };
}
