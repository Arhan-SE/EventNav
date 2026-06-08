"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { Warning, Phone, FirstAid, Shield, DoorOpen, X, MapPin } from "@phosphor-icons/react";
import Map, { Marker, Source, Layer } from "react-map-gl";
import Link from "next/link";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Button } from "@/components/ui/button";
import { MAPBOX_TOKEN, VENUE_CENTER, VENUE_ZOOM } from "@/lib/mapbox";
import { isMapboxConfigured } from "@/lib/mapbox";
import { recordMapLoad } from "@/lib/mapbox-rate-limiter";
import { EMERGENCY_GEOJSON, EXIT_ROUTE } from "@/lib/venue-geojson";
import type { EmergencyPoint } from "@/types";
import type { LayerProps } from "react-map-gl";

const EMERGENCY_POINTS: EmergencyPoint[] = [
  { id: "ex1", type: "exit", name: "Emergency Exit A", distance: 45, hall: "Hall 1", direction: "North corridor, left side" },
  { id: "ex2", type: "exit", name: "Emergency Exit B", distance: 78, hall: "Hall 2", direction: "South wall, main entrance" },
  { id: "ex3", type: "exit", name: "Emergency Exit C", distance: 120, hall: "West Wing", direction: "Outdoor path to carpark" },
  { id: "med1", type: "medical", name: "Medical Station 1", distance: 95, hall: "Hall 3", direction: "Near Registration Desk" },
  { id: "med2", type: "medical", name: "First Aid Post", distance: 160, hall: "East Hall", direction: "By main entrance" },
  { id: "sec1", type: "security", name: "Security Point A", distance: 55, hall: "Lobby", direction: "Main gate" },
  { id: "sec2", type: "security", name: "Security Command", distance: 200, hall: "Control Room", direction: "Staff only area" },
];

const TYPE_CONFIG = {
  exit: { icon: DoorOpen, color: "#10B981", bg: "rgba(16,185,129,0.1)", label: "Exit" },
  medical: { icon: FirstAid, color: "#EF4444", bg: "rgba(239,68,68,0.1)", label: "Medical" },
  security: { icon: Shield, color: "#3B82F6", bg: "rgba(59,130,246,0.1)", label: "Security" },
};

const FILTER_TYPES = ["All", "Exit", "Medical", "Security"] as const;

export default function EmergencyPage() {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [showCall, setShowCall] = useState(false);

  const filtered = activeFilter === "All"
    ? EMERGENCY_POINTS
    : EMERGENCY_POINTS.filter((p) => p.type === activeFilter.toLowerCase());

  const nearest = EMERGENCY_POINTS.filter((p) => p.type === "exit").sort((a, b) => a.distance - b.distance)[0];

  return (
    <div
      className="flex flex-col min-h-full"
      style={{ background: "var(--bg-base)" }}
    >
      {/* Emergency header — always red regardless of theme */}
      <div
        className="px-5 py-4 flex items-center justify-between border-b"
        style={{ backgroundColor: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.15)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(239,68,68,0.12)" }}>
            <Warning size={20} weight="fill" style={{ color: "#EF4444" }} />
          </div>
          <div>
            <h1 className="text-[15px] font-bold" style={{ color: "#EF4444" }}>Emergency Mode</h1>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>Nearest exit: {nearest?.name} · {nearest?.distance}m</p>
          </div>
        </div>
        <Link href="/home">
          <button className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(239,68,68,0.1)" }}>
            <X size={16} style={{ color: "#EF4444" }} />
          </button>
        </Link>
      </div>

      {/* Venue map with emergency overlays */}
      <div className="mx-5 mt-4 rounded-2xl overflow-hidden border" style={{ borderColor: "rgba(239,68,68,0.2)", minHeight: 200 }}>
        <EmergencyMap />
      </div>

      {/* Filter */}
      <div className="flex gap-2 px-5 mt-4 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        {FILTER_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setActiveFilter(type)}
            className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150"
            style={{
              backgroundColor: activeFilter === type ? "#EF4444" : "var(--bg-surface)",
              color: activeFilter === type ? "white" : "var(--text-muted)",
              borderColor: activeFilter === type ? "#EF4444" : "var(--border)",
            }}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Points list */}
      <div className="flex-1 px-5 mt-4 pb-24 space-y-2">
        {filtered.map((point, i) => {
          const cfg = TYPE_CONFIG[point.type];
          return (
            <motion.div
              key={point.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              className="flex items-center gap-3 p-4 rounded-2xl border"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
                <cfg.icon size={20} weight="fill" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{point.name}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{point.direction}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold" style={{ color: cfg.color }}>{point.distance}m</p>
                <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{point.hall}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Emergency call button — fixed at bottom */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full md:w-[390px] px-5 pb-8 pt-3" style={{ background: "linear-gradient(to top, var(--bg-base) 60%, transparent)" }}>
        <button
          onClick={() => setShowCall(true)}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-white transition-transform active:scale-[0.97]"
          style={{ backgroundColor: "#EF4444", boxShadow: "0 8px 32px rgba(239,68,68,0.4)" }}
        >
          <Phone size={20} weight="fill" />
          Call Security · Emergency
        </button>
      </div>

      {/* Call confirmation */}
      <AnimatePresence>
        {showCall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-8"
            style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="w-full rounded-3xl p-6 text-center"
              style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)" }}
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: "rgba(239,68,68,0.12)" }}>
                <Phone size={32} weight="fill" style={{ color: "#EF4444" }} />
              </div>
              <h3 className="text-lg font-bold mb-1" style={{ color: "var(--text-primary)" }}>Calling Security</h3>
              <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>Connecting to event security team...</p>
              <Button variant="secondary" size="md" className="w-full" onClick={() => setShowCall(false)} style={{ borderColor: "rgba(239,68,68,0.3)", color: "#EF4444" }}>
                Cancel
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MARKER_CONFIG = {
  exit:     { color: "#10B981", label: "E", shadow: "rgba(16,185,129,0.5)"  },
  medical:  { color: "#EF4444", label: "+", shadow: "rgba(239,68,68,0.5)"   },
  security: { color: "#3B82F6", label: "S", shadow: "rgba(59,130,246,0.5)"  },
};

function EmergencyMap() {
  const [mapboxReady, setMapboxReady] = useState(false);

  useEffect(() => {
    setMapboxReady(isMapboxConfigured());
  }, []);

  const exitRouteLayer: LayerProps = {
    id: "exit-route",
    type: "line",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-color": "#10B981",
      "line-width": 3,
      "line-dasharray": [6, 3],
      "line-opacity": 0.9,
    },
  };

  if (!mapboxReady) {
    return (
      <svg viewBox="0 0 360 180" className="w-full" style={{ backgroundColor: "#0D1B2A" }}>
        <rect x="15" y="10" width="100" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="140" y="10" width="80" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="245" y="10" width="100" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="15" y="105" width="100" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="140" y="105" width="80" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="245" y="105" width="100" height="65" rx="6" fill="#162338" stroke="#1E3355" strokeWidth="1" />
        <rect x="125" y="0" width="10" height="180" fill="#0F1D2D" />
        <rect x="0" y="85" width="360" height="10" fill="#0F1D2D" />
        <circle cx="15" cy="42" r="8" fill="#10B981" opacity="0.9" /><text x="15" y="46" textAnchor="middle" fill="white" fontSize="7" fontWeight="700">E</text>
        <circle cx="345" cy="42" r="8" fill="#10B981" opacity="0.9" /><text x="345" y="46" textAnchor="middle" fill="white" fontSize="7" fontWeight="700">E</text>
        <circle cx="180" cy="42" r="8" fill="#EF4444" opacity="0.9" /><text x="180" y="46" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">+</text>
        <circle cx="345" cy="137" r="8" fill="#3B82F6" opacity="0.9" /><text x="345" y="141" textAnchor="middle" fill="white" fontSize="7" fontWeight="700">S</text>
        <circle cx="180" cy="90" r="7" fill="#3B82F6" /><circle cx="180" cy="90" r="12" fill="#3B82F6" opacity="0.2" />
        <path d="M 180 90 L 130 90 L 15 90 L 15 42" stroke="#10B981" strokeWidth="2" strokeDasharray="6 3" fill="none" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  return (
    <div style={{ height: 200, position: "relative" }}>
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        initialViewState={{
          longitude: VENUE_CENTER[0],
          latitude: VENUE_CENTER[1],
          zoom: VENUE_ZOOM - 0.5,
          pitch: 30,
          bearing: 0,
        }}
        style={{ width: "100%", height: "100%" }}
        onLoad={() => recordMapLoad()}
        attributionControl={false}
        interactive={false}
      >
        {/* Exit route overlay */}
        <Source id="exit-route" type="geojson" data={EXIT_ROUTE}>
          <Layer {...exitRouteLayer} />
        </Source>

        {/* Emergency point markers */}
        {EMERGENCY_GEOJSON.features.map((feature) => {
          const cfg = MARKER_CONFIG[feature.properties.type];
          const [lng, lat] = feature.geometry.coordinates;
          return (
            <Marker key={feature.properties.id} longitude={lng} latitude={lat} anchor="center">
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  backgroundColor: cfg.color,
                  border: "2px solid white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "white",
                  boxShadow: `0 0 10px ${cfg.shadow}, 0 2px 6px rgba(0,0,0,0.4)`,
                }}
                title={feature.properties.name}
              >
                {cfg.label}
              </div>
            </Marker>
          );
        })}

        {/* User position */}
        <Marker longitude={VENUE_CENTER[0]} latitude={VENUE_CENTER[1] - 0.0023} anchor="center">
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", width: 24, height: 24, borderRadius: "50%", backgroundColor: "rgba(59,130,246,0.25)" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#3B82F6", border: "2px solid white", boxShadow: "0 2px 6px rgba(0,0,0,0.4)", zIndex: 1 }} />
          </div>
        </Marker>
      </Map>
    </div>
  );
}
