"use client";

import { useState, useCallback, useRef } from "react";
import type { FeatureCollection, LineString } from "geojson";
import { navigation as navApi, auth } from "@/lib/api";

// ─── Venue graph (mirrors backend seed data) ─────────────────────────────────

export interface VenueNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: "EXIT" | "ROOM" | "CORRIDOR" | "ELEVATOR" | "STAIRS" | "MEDICAL" | "SECURITY";
  accessible: boolean;
}

interface VenueEdge {
  from: string;
  to: string;
  distance: number;
}

export const VENUE_NODES: VenueNode[] = [
  { id: "registration",    name: "Registration",    lat: 51.5074, lng: -0.0252, type: "EXIT",      accessible: true },
  { id: "corridor_main",   name: "Main Corridor",   lat: 51.5077, lng: -0.0248, type: "CORRIDOR",  accessible: true },
  { id: "main_stage",      name: "Main Stage",      lat: 51.5083, lng: -0.0240, type: "ROOM",      accessible: true },
  { id: "conference_hall", name: "Conference Hall", lat: 51.5080, lng: -0.0255, type: "ROOM",      accessible: true },
  { id: "food_court",      name: "Food Court",      lat: 51.5076, lng: -0.0242, type: "ROOM",      accessible: true },
  { id: "gallery",         name: "Gallery",         lat: 51.5085, lng: -0.0250, type: "ROOM",      accessible: true },
  { id: "rest_area",       name: "Rest Area",       lat: 51.5083, lng: -0.0256, type: "ROOM",      accessible: true },
  { id: "workshop",        name: "Workshop Zone",   lat: 51.5079, lng: -0.0235, type: "ROOM",      accessible: true },
  { id: "exit_north",      name: "North Exit",      lat: 51.5088, lng: -0.0245, type: "EXIT",      accessible: true },
  { id: "medical",         name: "Medical Station", lat: 51.5075, lng: -0.0246, type: "MEDICAL",   accessible: true },
  { id: "security",        name: "Security Point",  lat: 51.5073, lng: -0.0250, type: "SECURITY",  accessible: true },
];

const VENUE_EDGES: VenueEdge[] = [
  { from: "registration",    to: "corridor_main",   distance: 40 },
  { from: "corridor_main",   to: "main_stage",      distance: 80 },
  { from: "corridor_main",   to: "conference_hall", distance: 60 },
  { from: "corridor_main",   to: "food_court",      distance: 45 },
  { from: "corridor_main",   to: "gallery",         distance: 90 },
  { from: "corridor_main",   to: "rest_area",       distance: 100 },
  { from: "corridor_main",   to: "workshop",        distance: 70 },
  { from: "corridor_main",   to: "exit_north",      distance: 80 },
  { from: "registration",    to: "medical",         distance: 20 },
  { from: "registration",    to: "security",        distance: 15 },
  { from: "gallery",         to: "rest_area",       distance: 40 },
];

// ─── Dijkstra (client-side fallback) ────────────────────────────────────────

function localDijkstra(startId: string, endId: string): VenueNode[] | null {
  const nodeMap = new Map(VENUE_NODES.map(n => [n.id, n]));
  const adj: Record<string, { to: string; dist: number }[]> = {};
  VENUE_NODES.forEach(n => { adj[n.id] = []; });

  for (const e of VENUE_EDGES) {
    adj[e.from].push({ to: e.to, dist: e.distance });
    adj[e.to].push({ to: e.from, dist: e.distance }); // bidirectional
  }

  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const visited = new Set<string>();
  VENUE_NODES.forEach(n => { distances[n.id] = Infinity; previous[n.id] = null; });
  distances[startId] = 0;

  while (true) {
    let curr: string | null = null;
    let minD = Infinity;
    for (const { id } of VENUE_NODES) {
      if (!visited.has(id) && distances[id] < minD) { minD = distances[id]; curr = id; }
    }
    if (!curr || curr === endId) break;
    visited.add(curr);
    for (const neighbor of (adj[curr] ?? [])) {
      const d = distances[curr] + neighbor.dist;
      if (d < distances[neighbor.to]) {
        distances[neighbor.to] = d;
        previous[neighbor.to] = curr;
      }
    }
  }

  if (distances[endId] === Infinity) return null;

  const path: string[] = [];
  let cur: string | null = endId;
  while (cur) { path.push(cur); cur = previous[cur] ?? null; }
  path.reverse();
  return path.map(id => nodeMap.get(id)!).filter(Boolean);
}

// ─── Turn instruction generation ─────────────────────────────────────────────

function bearing(a: VenueNode, b: VenueNode): number {
  const dLng = b.lng - a.lng;
  const dLat = b.lat - a.lat;
  return (Math.atan2(dLng, dLat) * 180) / Math.PI;
}

function turnInstruction(from: VenueNode | undefined, to: VenueNode): string {
  if (!from) return `Head to ${to.name}`;
  const br = bearing(from, to);
  const absB = Math.abs(br);
  if (absB < 30) return `Continue straight to ${to.name}`;
  if (br > 30 && br < 150) return `Turn right toward ${to.name}`;
  if (br < -30 && br > -150) return `Turn left toward ${to.name}`;
  return `Continue to ${to.name}`;
}

export interface NavStep {
  nodeId: string;
  name: string;
  instruction: string;
  distance: number;
}

export interface ActiveRoute {
  path: VenueNode[];
  steps: NavStep[];
  totalDistance: number;
  durationSeconds: number;
  geojson: FeatureCollection<LineString>;
  startNode: VenueNode;
  endNode: VenueNode;
}

function buildRoute(path: VenueNode[]): ActiveRoute {
  if (path.length < 2) throw new Error("Route too short");

  let totalDistance = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const edge = VENUE_EDGES.find(
      e => (e.from === a.id && e.to === b.id) || (e.from === b.id && e.to === a.id),
    );
    totalDistance += edge?.distance ?? 40;
  }

  const steps: NavStep[] = path.slice(1).map((node, i) => ({
    nodeId: node.id,
    name: node.name,
    instruction: turnInstruction(path[i], node),
    distance: VENUE_EDGES.find(
      e => (e.from === path[i].id && e.to === node.id) || (e.from === node.id && e.to === path[i].id),
    )?.distance ?? 40,
  }));

  const geojson: FeatureCollection<LineString> = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: path.map(n => [n.lng, n.lat]),
        },
      },
    ],
  };

  return {
    path,
    steps,
    totalDistance,
    durationSeconds: Math.round(totalDistance / 1.4),
    geojson,
    startNode: path[0],
    endNode: path[path.length - 1],
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseNavigationReturn {
  isNavigating: boolean;
  currentStepIndex: number;
  activeRoute: ActiveRoute | null;
  startNode: VenueNode | null;
  endNode: VenueNode | null;
  isLoading: boolean;
  error: string | null;
  startNavigation: (startId: string, endId: string, avoidCrowds?: boolean, accessibleOnly?: boolean) => Promise<void>;
  endNavigation: () => void;
  nextStep: () => void;
  prevStep: () => void;
  setStart: (node: VenueNode | null) => void;
  setEnd: (node: VenueNode | null) => void;
}

const DEFAULT_VENUE_ID = ""; // fetched from backend or left empty to use local routing

export function useNavigation(): UseNavigationReturn {
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute | null>(null);
  const [startNode, setStart] = useState<VenueNode | null>(VENUE_NODES[0]);
  const [endNode, setEnd] = useState<VenueNode | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const venueIdRef = useRef<string>("");

  const startNavigation = useCallback(async (
    startId: string,
    endId: string,
    avoidCrowds = false,
    accessibleOnly = false,
  ) => {
    setIsLoading(true);
    setError(null);

    let path: VenueNode[] | null = null;

    // Try backend first (needs auth token)
    if (auth.isLoggedIn() && venueIdRef.current) {
      try {
        const result = await navApi.route({
          venueId: venueIdRef.current,
          startNodeId: startId,
          endNodeId: endId,
          avoidCrowds,
          accessibleOnly,
        });
        // Map backend nodes to our VenueNode format
        const nodeMap = new Map(VENUE_NODES.map(n => [n.id, n]));
        path = (result.path as any[]).map((n: any) => nodeMap.get(n.id) ?? n).filter(Boolean);
      } catch {
        // Fall through to local routing
      }
    }

    // Local Dijkstra fallback
    if (!path || path.length < 2) {
      path = localDijkstra(startId, endId);
    }

    if (!path || path.length < 2) {
      setError("No route found between these locations");
      setIsLoading(false);
      return;
    }

    const route = buildRoute(path);
    setActiveRoute(route);
    setCurrentStepIndex(0);
    setIsNavigating(true);
    setIsLoading(false);
  }, []);

  const endNavigation = useCallback(() => {
    setIsNavigating(false);
    setActiveRoute(null);
    setCurrentStepIndex(0);
    setError(null);
  }, []);

  const nextStep = useCallback(() => {
    if (!activeRoute) return;
    setCurrentStepIndex(i => Math.min(i + 1, activeRoute.steps.length - 1));
  }, [activeRoute]);

  const prevStep = useCallback(() => {
    setCurrentStepIndex(i => Math.max(i - 1, 0));
  }, []);

  return {
    isNavigating,
    currentStepIndex,
    activeRoute,
    startNode,
    endNode,
    isLoading,
    error,
    startNavigation,
    endNavigation,
    nextStep,
    prevStep,
    setStart,
    setEnd,
  };
}
