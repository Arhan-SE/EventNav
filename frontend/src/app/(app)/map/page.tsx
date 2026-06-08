"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Gear, Plus, Minus, Crosshair, EyeSlash,
  ArrowRight, ArrowLeft as ArrowLeftIcon, NavigationArrow, X, MagnifyingGlass, Fire,
  MapPin, CaretRight, SpinnerGap,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useTheme } from "@/hooks/useTheme";
import { useNavigation, VENUE_NODES, type VenueNode } from "@/hooks/useNavigation";
import { useGPS } from "@/hooks/useGPS";
import { MapFallback } from "@/components/map/MapFallback";
import { Button } from "@/components/ui/button";
import { isMapboxConfigured } from "@/lib/mapbox";
import { canLoadMap } from "@/lib/mapbox-rate-limiter";
import { formatDistance, formatDuration } from "@/lib/utils";

const MapboxMap = dynamic(() => import("@/components/map/MapboxMap"), {
  ssr: false,
  loading: () => null,
});

type MapMode = "mapbox" | "fallback" | "pending";
type ActiveLayer = "default" | "heatmap";

export default function MapPage() {
  const { isGlow } = useTheme();
  const [showSearch, setShowSearch] = useState(false);
  const [mapMode, setMapMode] = useState<MapMode>("pending");
  const [showQuotaBanner, setShowQuotaBanner] = useState(false);
  const [activeLayer, setActiveLayer] = useState<ActiveLayer>("default");
  const [avoidCrowds, setAvoidCrowds] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  const {
    isNavigating, activeRoute, currentStepIndex, isLoading, error,
    startNode, endNode, setStart, setEnd,
    startNavigation, endNavigation, nextStep, prevStep,
  } = useNavigation();

  const { position, isTracking, startTracking, stopTracking, error: gpsError } = useGPS();

  useEffect(() => {
    if (!isMapboxConfigured()) setMapMode("fallback");
    else if (!canLoadMap()) { setMapMode("fallback"); setShowQuotaBanner(true); }
    else setMapMode("mapbox");
  }, []);

  // Auto-start GPS on mount
  useEffect(() => {
    startTracking();
    return () => stopTracking();
  }, []);

  const handleStartNavigation = async () => {
    if (!startNode || !endNode) return;
    await startNavigation(startNode.id, endNode.id, avoidCrowds, accessibleOnly);
  };

  const currentStep = activeRoute?.steps[currentStepIndex];
  const totalSteps = activeRoute?.steps.length ?? 0;

  return (
    <div
      className="relative w-full h-dvh md:h-[844px] overflow-hidden"
      style={{ backgroundColor: isGlow ? "#080B14" : "#0D1B2A" }}
    >
      {/* ── Map layer ────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {mapMode === "fallback" && (
          <motion.div key="fallback" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <MapFallback
              isGlow={isGlow}
              isNavigating={isNavigating}
              activeLayer={activeLayer}
              routeType="fastest"
              showQuotaBanner={showQuotaBanner}
            />
          </motion.div>
        )}
        {(mapMode === "mapbox" || mapMode === "pending") && (
          <motion.div
            key="mapbox"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: mapMode === "mapbox" ? 1 : 0 }}
            transition={{ duration: 0.6 }}
          >
            <MapFallback isGlow={isGlow} isNavigating={isNavigating} activeLayer={activeLayer} routeType="fastest" />
            {mapMode === "mapbox" && (
              <MapboxMap
                isNavigating={isNavigating}
                activeLayer={activeLayer}
                routeGeojson={activeRoute?.geojson}
                userLat={position?.lat}
                userLng={position?.lng}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Top controls ─────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-safe px-4 pt-4 flex items-center gap-3">
        <Link href="/home">
          <button className="glass w-10 h-10 rounded-xl flex items-center justify-center" style={{ boxShadow: "var(--shadow-md)" }}>
            <ArrowLeft size={18} className="text-white" />
          </button>
        </Link>

        <button
          onClick={() => setShowSearch(true)}
          className="flex-1 glass flex items-center gap-3 px-4 py-2.5 rounded-xl"
          style={{ boxShadow: "var(--shadow-md)" }}
        >
          <MagnifyingGlass size={16} className="text-white opacity-60" />
          <span className="text-sm font-medium text-white opacity-70">
            {isNavigating && endNode ? `→ ${endNode.name}` : "Where do you want to go?"}
          </span>
        </button>

        <button className="glass w-10 h-10 rounded-xl flex items-center justify-center" style={{ boxShadow: "var(--shadow-md)" }}>
          <Gear size={18} className="text-white" />
        </button>
      </div>

      {/* ── GPS status badge ─────────────────────────────────────── */}
      {position && !isNavigating && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-20 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full"
          style={{ backgroundColor: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)" }}
        >
          <div className="w-2 h-2 rounded-full bg-emerald-400" style={{ animation: "userPulse 2s infinite" }} />
          <span className="text-xs font-medium text-emerald-400">GPS Active · {Math.round(position.accuracy)}m</span>
        </motion.div>
      )}

      {/* ── Turn-by-turn banner ──────────────────────────────────── */}
      {isNavigating && currentStep && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute top-20 left-4 right-4 z-20 rounded-2xl p-4"
          style={{
            background: isGlow
              ? "linear-gradient(135deg, rgba(0,212,255,0.92), rgba(168,85,247,0.92))"
              : "var(--accent)",
          }}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <ArrowRight size={24} weight="bold" className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium opacity-80">
                Step {currentStepIndex + 1} of {totalSteps} · {formatDistance(currentStep.distance)}
              </p>
              <p className="text-white font-bold text-base leading-tight truncate">
                {currentStep.instruction}
              </p>
            </div>
          </div>
          {/* Step navigation arrows */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              className="flex-1 py-2 rounded-xl bg-white/15 disabled:opacity-30 flex items-center justify-center gap-1"
            >
              <ArrowLeftIcon size={14} className="text-white" />
              <span className="text-xs text-white">Prev</span>
            </button>
            <button
              onClick={nextStep}
              disabled={currentStepIndex === totalSteps - 1}
              className="flex-1 py-2 rounded-xl bg-white/15 disabled:opacity-30 flex items-center justify-center gap-1"
            >
              <span className="text-xs text-white">Next</span>
              <CaretRight size={14} className="text-white" />
            </button>
          </div>
        </motion.div>
      )}

      {/* ── Map controls ─────────────────────────────────────────── */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
        <MapControlButton onClick={() => {}}>
          <Plus size={18} className="text-white" />
        </MapControlButton>
        <MapControlButton onClick={() => {}}>
          <Minus size={18} className="text-white" />
        </MapControlButton>
        <MapControlButton onClick={() => {}}>
          <Crosshair size={18} className="text-white" />
        </MapControlButton>
        <MapControlButton onClick={() => setActiveLayer(l => l === "heatmap" ? "default" : "heatmap")}>
          {activeLayer === "heatmap" ? (
            <EyeSlash size={18} className="text-white" />
          ) : (
            <Fire size={18} className="text-white" />
          )}
        </MapControlButton>
      </div>

      {/* ── Error toast ───────────────────────────────────────────── */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-36 left-4 right-4 z-20 p-3 rounded-xl"
          style={{ backgroundColor: "rgba(239,68,68,0.9)" }}
        >
          <p className="text-white text-sm font-medium">{error}</p>
        </motion.div>
      )}

      {/* ── Bottom panel ─────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        {isNavigating && activeRoute ? (
          <NavigationBottomPanel
            route={activeRoute}
            currentStepIndex={currentStepIndex}
            onEnd={endNavigation}
            isGlow={isGlow}
          />
        ) : (
          <RouteSelectionPanel
            startNode={startNode}
            endNode={endNode}
            onPickStart={() => setShowSearch(true)}
            onPickEnd={() => setShowSearch(true)}
            onStart={handleStartNavigation}
            isLoading={isLoading}
            avoidCrowds={avoidCrowds}
            setAvoidCrowds={setAvoidCrowds}
            accessibleOnly={accessibleOnly}
            setAccessibleOnly={setAccessibleOnly}
            isGlow={isGlow}
          />
        )}
      </div>

      {/* ── Search / destination picker ──────────────────────────── */}
      <AnimatePresence>
        {showSearch && (
          <NodePickerOverlay
            onClose={() => setShowSearch(false)}
            onSelectStart={(node) => { setStart(node); setShowSearch(false); }}
            onSelectEnd={(node) => { setEnd(node); setShowSearch(false); }}
            currentStart={startNode}
            currentEnd={endNode}
            isGlow={isGlow}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MapControlButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="glass w-10 h-10 rounded-xl flex items-center justify-center transition-transform active:scale-95"
      style={{ boxShadow: "var(--shadow-md)" }}
    >
      {children}
    </button>
  );
}

function RouteSelectionPanel({
  startNode, endNode, onPickStart, onPickEnd, onStart, isLoading,
  avoidCrowds, setAvoidCrowds, accessibleOnly, setAccessibleOnly, isGlow,
}: {
  startNode: VenueNode | null;
  endNode: VenueNode | null;
  onPickStart: () => void;
  onPickEnd: () => void;
  onStart: () => void;
  isLoading: boolean;
  avoidCrowds: boolean;
  setAvoidCrowds: (v: boolean) => void;
  accessibleOnly: boolean;
  setAccessibleOnly: (v: boolean) => void;
  isGlow: boolean;
}) {
  return (
    <motion.div
      initial={{ y: 200 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="map-overlay rounded-t-3xl px-5 pt-5 pb-8"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      <div className="w-12 h-1 rounded-full mx-auto mb-4" style={{ backgroundColor: "var(--border-strong)" }} />

      {/* From / To pickers */}
      <div className="space-y-2 mb-4">
        <button
          onClick={onPickStart}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl border text-left"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "rgba(16,185,129,0.2)" }}>
            <MapPin size={14} style={{ color: "#10B981" }} weight="fill" />
          </div>
          <div>
            <p className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>FROM</p>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              {startNode?.name ?? "My Location"}
            </p>
          </div>
        </button>

        <button
          onClick={onPickEnd}
          className="w-full flex items-center gap-3 p-3.5 rounded-xl border text-left"
          style={{ borderColor: endNode ? "var(--accent)" : "var(--border)", backgroundColor: "var(--bg-surface)" }}
        >
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "rgba(59,130,246,0.2)" }}>
            <NavigationArrow size={14} style={{ color: "var(--accent)" }} weight="fill" />
          </div>
          <div>
            <p className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>TO</p>
            <p className="text-sm font-semibold" style={{ color: endNode ? "var(--accent)" : "var(--text-muted)" }}>
              {endNode?.name ?? "Choose destination…"}
            </p>
          </div>
        </button>
      </div>

      {/* Options */}
      <div className="flex gap-2 mb-4">
        <ToggleChip active={avoidCrowds} onToggle={() => setAvoidCrowds(!avoidCrowds)} label="Avoid Crowds" />
        <ToggleChip active={accessibleOnly} onToggle={() => setAccessibleOnly(!accessibleOnly)} label="Accessible" />
      </div>

      <Button
        variant={isGlow ? "glow" : "primary"}
        size="lg"
        className="w-full"
        onClick={onStart}
        disabled={!endNode || isLoading}
      >
        {isLoading ? (
          <SpinnerGap size={18} className="animate-spin" />
        ) : (
          <NavigationArrow size={18} weight="fill" />
        )}
        {isLoading ? "Calculating…" : "Start Navigation"}
      </Button>
    </motion.div>
  );
}

function ToggleChip({ active, onToggle, label }: { active: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      onClick={onToggle}
      className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-all"
      style={{
        backgroundColor: active ? "var(--accent)" : "var(--bg-surface)",
        borderColor: active ? "var(--accent)" : "var(--border)",
        color: active ? "white" : "var(--text-muted)",
      }}
    >
      {label}
    </button>
  );
}

function NavigationBottomPanel({
  route, currentStepIndex, onEnd, isGlow,
}: {
  route: NonNullable<ReturnType<typeof useNavigation>["activeRoute"]>;
  currentStepIndex: number;
  onEnd: () => void;
  isGlow: boolean;
}) {
  const remaining = route.steps.slice(currentStepIndex);
  const remainingDist = remaining.reduce((sum, s) => sum + s.distance, 0);

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="map-overlay rounded-t-3xl px-5 pt-5 pb-8"
      style={{ borderTop: "1px solid var(--border)" }}
    >
      <div className="w-12 h-1 rounded-full mx-auto mb-4" style={{ backgroundColor: "var(--border-strong)" }} />

      {/* Progress bar */}
      <div className="h-1.5 rounded-full mb-3" style={{ backgroundColor: "var(--border)" }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${((currentStepIndex) / Math.max(route.steps.length - 1, 1)) * 100}%`,
            background: isGlow ? "linear-gradient(90deg, #00D4FF, #A855F7)" : "var(--accent)",
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            {formatDuration(Math.round(remainingDist / 1.4))}
            <span className="text-sm font-medium ml-2" style={{ color: "var(--text-muted)" }}>
              ({formatDistance(remainingDist)})
            </span>
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
            to {route.endNode.name}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={onEnd}
          className="rounded-xl"
          style={{ borderColor: "rgba(239,68,68,0.3)", color: "#EF4444" }}
        >
          <X size={14} />
          End Route
        </Button>
      </div>
    </motion.div>
  );
}

function NodePickerOverlay({
  onClose, onSelectStart, onSelectEnd, currentStart, currentEnd, isGlow,
}: {
  onClose: () => void;
  onSelectStart: (n: VenueNode) => void;
  onSelectEnd: (n: VenueNode) => void;
  currentStart: VenueNode | null;
  currentEnd: VenueNode | null;
  isGlow: boolean;
}) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"start" | "end">("end");

  const filtered = VENUE_NODES.filter(
    n => n.name.toLowerCase().includes(query.toLowerCase()),
  );

  const typeIcon: Record<string, string> = {
    ROOM: "🏛️", EXIT: "🚪", CORRIDOR: "🛤️", MEDICAL: "🏥", SECURITY: "🛡️",
    ELEVATOR: "🛗", STAIRS: "🪜",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="absolute bottom-0 left-0 right-0 rounded-t-3xl px-5 pt-6 pb-12"
        style={{ backgroundColor: "var(--bg-elevated)", borderTop: "1px solid var(--border)", maxHeight: "80vh", overflowY: "auto" }}
      >
        {/* Toggle start/end */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode("start")}
            className="flex-1 py-2 rounded-xl text-xs font-semibold border transition-all"
            style={{
              backgroundColor: mode === "start" ? "rgba(16,185,129,0.15)" : "var(--bg-surface)",
              borderColor: mode === "start" ? "#10B981" : "var(--border)",
              color: mode === "start" ? "#10B981" : "var(--text-muted)",
            }}
          >
            From: {currentStart?.name ?? "My Location"}
          </button>
          <button
            onClick={() => setMode("end")}
            className="flex-1 py-2 rounded-xl text-xs font-semibold border transition-all"
            style={{
              backgroundColor: mode === "end" ? "var(--accent-light)" : "var(--bg-surface)",
              borderColor: mode === "end" ? "var(--accent)" : "var(--border)",
              color: mode === "end" ? "var(--accent)" : "var(--text-muted)",
            }}
          >
            To: {currentEnd?.name ?? "Choose…"}
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border"
            style={{ borderColor: "var(--accent)", backgroundColor: "var(--bg-surface)" }}
          >
            <MagnifyingGlass size={16} style={{ color: "var(--accent)" }} />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={`Search ${mode === "start" ? "starting point" : "destination"}…`}
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: "var(--text-primary)" }}
            />
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border flex items-center justify-center"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-surface)" }}
          >
            <X size={16} style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>

        <div className="space-y-2">
          {filtered.map(node => (
            <button
              key={node.id}
              onClick={() => mode === "start" ? onSelectStart(node) : onSelectEnd(node)}
              className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border)",
                opacity: (mode === "start" && node.id === currentStart?.id) || (mode === "end" && node.id === currentEnd?.id) ? 0.5 : 1,
              }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: "var(--bg-elevated)" }}
              >
                {typeIcon[node.type] ?? "📍"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {node.name}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {node.type.charAt(0) + node.type.slice(1).toLowerCase()}
                  {!node.accessible ? " · No wheelchair access" : ""}
                </p>
              </div>
              <CaretRight size={16} style={{ color: "var(--text-muted)" }} />
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
