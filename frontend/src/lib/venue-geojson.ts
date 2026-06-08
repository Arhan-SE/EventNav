// Venue floorplan as GeoJSON, positioned around VENUE_CENTER.
// Coordinates are derived from the SVG layout (360×600px) mapped to real-world
// lat/lng around a demo venue location (adjust VENUE_CENTER in .env for production).
//
// SVG → coordinate mapping:
//   lng(x) = -0.0281 + x * 0.00002   (venue spans ~500m E-W)
//   lat(y) = 51.5112 - y * 0.0000105  (venue spans ~630m N-S, inverted Y)

import type { FeatureCollection, Feature, Polygon, Point, LineString } from "geojson";

// ── Hall polygons ─────────────────────────────────────────────────────────

export interface HallProperties {
  id: string;
  name: string;
  hall: string;
  crowd: number; // 0–1
  type: "venue-hall";
}

function hallPolygon(
  id: string,
  name: string,
  hall: string,
  crowd: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): Feature<Polygon, HallProperties> {
  const toCoord = (x: number, y: number): [number, number] => [
    -0.0281 + x * 0.00002,
    51.5112 - y * 0.0000105,
  ];
  const [nw, ne, se, sw] = [
    toCoord(x1, y1),
    toCoord(x2, y1),
    toCoord(x2, y2),
    toCoord(x1, y2),
  ];
  return {
    type: "Feature",
    properties: { id, name, hall, crowd, type: "venue-hall" },
    geometry: {
      type: "Polygon",
      coordinates: [[nw, ne, se, sw, nw]],
    },
  };
}

export const VENUE_HALLS: FeatureCollection<Polygon, HallProperties> = {
  type: "FeatureCollection",
  features: [
    hallPolygon("hall1", "Main Stage",        "Hall 1",          0.87, 15,  15,  130, 100),
    hallPolygon("hall3", "Conference Hall",   "Hall 3",          0.55, 230, 15,  345, 100),
    hallPolygon("hall2", "Food Court",        "Hall 2",          0.72, 15,  150, 130, 235),
    hallPolygon("gallery","Gallery",          "East Hall",       0.35, 230, 150, 345, 235),
    hallPolygon("rest",  "Rest Area",         "West Wing",       0.45, 15,  340, 130, 405),
    hallPolygon("ws",    "Workshop",          "Hall 4",          0.28, 230, 340, 345, 405),
    hallPolygon("lobby", "Registration",      "Lobby",           0.62, 80,  490, 280, 570),
  ],
};

// ── Crowd intensity points (for Mapbox heatmap layer) ─────────────────────

export interface CrowdProperties {
  intensity: number;
}

function crowdPoint(lng: number, lat: number, intensity: number): Feature<Point, CrowdProperties> {
  return {
    type: "Feature",
    properties: { intensity },
    geometry: { type: "Point", coordinates: [lng, lat] },
  };
}

export const CROWD_POINTS: FeatureCollection<Point, CrowdProperties> = {
  type: "FeatureCollection",
  features: [
    // Main Stage — packed
    crowdPoint(-0.0267, 51.5106, 0.87),
    crowdPoint(-0.0270, 51.5104, 0.80),
    crowdPoint(-0.0264, 51.5108, 0.75),
    // Food Court — high
    crowdPoint(-0.0267, 51.5092, 0.72),
    crowdPoint(-0.0263, 51.5090, 0.65),
    // Conference Hall — moderate
    crowdPoint(-0.0224, 51.5106, 0.55),
    // Registration — high
    crowdPoint(-0.0245, 51.5057, 0.62),
    crowdPoint(-0.0240, 51.5055, 0.55),
    // Gallery — low
    crowdPoint(-0.0224, 51.5092, 0.35),
    // Rest Area — moderate
    crowdPoint(-0.0267, 51.5073, 0.45),
    // Workshop — low
    crowdPoint(-0.0224, 51.5073, 0.28),
  ],
};

// ── Indoor route (Registration → Main Stage via central corridor) ─────────

export const INDOOR_ROUTE: FeatureCollection<LineString> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        // Follow the central corridor north from Registration to Main Stage
        coordinates: [
          [-0.0245, 51.5055], // Registration center
          [-0.0245, 51.5083], // Main horizontal corridor
          [-0.0267, 51.5083], // Turn west
          [-0.0267, 51.5106], // Main Stage
        ],
      },
    },
  ],
};

// ── Emergency points (exits, medical, security) ───────────────────────────

export interface EmergencyGeoProperties {
  id: string;
  type: "exit" | "medical" | "security";
  name: string;
  distance: number;
  hall: string;
  direction: string;
}

export const EMERGENCY_GEOJSON: FeatureCollection<Point, EmergencyGeoProperties> = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { id: "ex1", type: "exit",     name: "Emergency Exit A",    distance: 45,  hall: "Hall 1",      direction: "North corridor, left side"  }, geometry: { type: "Point", coordinates: [-0.0278, 51.5111] } },
    { type: "Feature", properties: { id: "ex2", type: "exit",     name: "Emergency Exit B",    distance: 78,  hall: "Hall 2",      direction: "South wall, main entrance"  }, geometry: { type: "Point", coordinates: [-0.0209, 51.5111] } },
    { type: "Feature", properties: { id: "ex3", type: "exit",     name: "Emergency Exit C",    distance: 120, hall: "West Wing",   direction: "Outdoor path to carpark"    }, geometry: { type: "Point", coordinates: [-0.0245, 51.5094] } },
    { type: "Feature", properties: { id: "med1", type: "medical", name: "Medical Station 1",   distance: 95,  hall: "Hall 3",      direction: "Near Registration Desk"     }, geometry: { type: "Point", coordinates: [-0.0245, 51.5111] } },
    { type: "Feature", properties: { id: "med2", type: "medical", name: "First Aid Post",      distance: 160, hall: "East Hall",   direction: "By main entrance"           }, geometry: { type: "Point", coordinates: [-0.0278, 51.5098] } },
    { type: "Feature", properties: { id: "sec1", type: "security", name: "Security Point A",  distance: 55,  hall: "Lobby",       direction: "Main gate"                  }, geometry: { type: "Point", coordinates: [-0.0209, 51.5098] } },
    { type: "Feature", properties: { id: "sec2", type: "security", name: "Security Command",  distance: 200, hall: "Control Room", direction: "Staff only area"           }, geometry: { type: "Point", coordinates: [-0.0245, 51.5049] } },
  ],
};

// Route to nearest exit (from user position in Registration area)
export const EXIT_ROUTE: FeatureCollection<LineString> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: [
          [-0.0245, 51.5055], // User position
          [-0.0245, 51.5083], // Central corridor
          [-0.0278, 51.5083], // Turn west
          [-0.0278, 51.5111], // Exit A
        ],
      },
    },
  ],
};
