import type { Theme } from "@/types";

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

export const MAP_STYLES: Record<Theme, string> = {
  light: process.env.NEXT_PUBLIC_MAPBOX_STYLE_LIGHT ?? "mapbox://styles/mapbox/light-v11",
  dark: process.env.NEXT_PUBLIC_MAPBOX_STYLE_DARK ?? "mapbox://styles/mapbox/dark-v11",
  glow: process.env.NEXT_PUBLIC_MAPBOX_STYLE_GLOW ?? "mapbox://styles/mapbox/dark-v11",
};

// [lng, lat] — GeoJSON / Mapbox coordinate order
export const VENUE_CENTER: [number, number] = [
  parseFloat(process.env.NEXT_PUBLIC_VENUE_LNG ?? "-0.0245"),
  parseFloat(process.env.NEXT_PUBLIC_VENUE_LAT ?? "51.5080"),
];

export const VENUE_ZOOM = parseFloat(process.env.NEXT_PUBLIC_VENUE_ZOOM ?? "17");

export const VENUE_NAME = process.env.NEXT_PUBLIC_VENUE_NAME ?? "EventNav Arena";

export function getMapStyle(theme: Theme): string {
  return MAP_STYLES[theme];
}

export function isMapboxConfigured(): boolean {
  return Boolean(MAPBOX_TOKEN);
}
