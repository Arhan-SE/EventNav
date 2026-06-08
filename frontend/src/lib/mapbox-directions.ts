// Mapbox Directions API wrapper.
// Used only for outdoor routing (transit → venue entrance).
// Indoor routing uses A* on the venue graph — no API call needed.
//
// Results are cached in sessionStorage per origin+destination pair so repeated
// navigations in a session don't burn quota.

import { MAPBOX_TOKEN, VENUE_CENTER } from "@/lib/mapbox";
import { canCallDirections, recordDirectionsCall } from "@/lib/mapbox-rate-limiter";
import { DEMO_ROUTES } from "@/lib/demo-data/navigation";

export interface DirectionsStep {
  instruction: string;
  distance: number;
  maneuver: string;
}

export interface DirectionsResult {
  geometry: GeoJSON.LineString;
  distance: number; // metres
  duration: number; // seconds
  steps: DirectionsStep[];
  fromCache: boolean;
  fromFallback: boolean;
}

function cacheKey(origin: [number, number], destination: [number, number]): string {
  return `eventnav_dir_${origin[0].toFixed(4)}_${origin[1].toFixed(4)}_${destination[0].toFixed(4)}_${destination[1].toFixed(4)}`;
}

function readCache(key: string): DirectionsResult | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as DirectionsResult;
  } catch {
    return null;
  }
}

function writeCache(key: string, result: DirectionsResult): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...result, fromCache: true }));
  } catch {
    // sessionStorage quota exceeded — ignore
  }
}

function fallbackResult(): DirectionsResult {
  const demo = DEMO_ROUTES[0];
  return {
    geometry: {
      type: "LineString",
      coordinates: [
        [VENUE_CENTER[0] - 0.003, VENUE_CENTER[1] - 0.001],
        [VENUE_CENTER[0] - 0.001, VENUE_CENTER[1]],
        VENUE_CENTER,
      ],
    },
    distance: demo.distance,
    duration: demo.duration,
    steps: demo.steps.map((s) => ({
      instruction: s.instruction,
      distance: s.distance,
      maneuver: s.landmark ?? "",
    })),
    fromCache: false,
    fromFallback: true,
  };
}

export async function fetchOutdoorRoute(
  origin: [number, number],
  destination: [number, number]
): Promise<DirectionsResult> {
  const key = cacheKey(origin, destination);
  const cached = readCache(key);
  if (cached) return cached;

  if (!MAPBOX_TOKEN || !canCallDirections()) {
    return fallbackResult();
  }

  const url =
    `https://api.mapbox.com/directions/v5/mapbox/walking/` +
    `${origin[0]},${origin[1]};${destination[0]},${destination[1]}` +
    `?access_token=${MAPBOX_TOKEN}&geometries=geojson&steps=true&language=en`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Directions API ${res.status}`);
    const json = await res.json() as {
      routes: Array<{
        geometry: GeoJSON.LineString;
        distance: number;
        duration: number;
        legs: Array<{ steps: Array<{ maneuver: { instruction: string; type: string }; distance: number }> }>;
      }>;
    };

    recordDirectionsCall();

    const route = json.routes[0];
    if (!route) return fallbackResult();

    const result: DirectionsResult = {
      geometry: route.geometry,
      distance: route.distance,
      duration: route.duration,
      steps: route.legs[0]?.steps.map((s) => ({
        instruction: s.maneuver.instruction,
        distance: s.distance,
        maneuver: s.maneuver.type,
      })) ?? [],
      fromCache: false,
      fromFallback: false,
    };

    writeCache(key, result);
    return result;
  } catch (err) {
    console.warn("[EventNav] Directions API failed, using fallback:", err);
    return fallbackResult();
  }
}
