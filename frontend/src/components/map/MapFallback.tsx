"use client";

import type { RouteType } from "@/types";

interface MapFallbackProps {
  isGlow: boolean;
  isNavigating: boolean;
  activeLayer: string;
  routeType: RouteType;
  showQuotaBanner?: boolean;
}

export function MapFallback({
  isGlow,
  isNavigating,
  activeLayer,
  showQuotaBanner = false,
}: MapFallbackProps) {
  const routeColor = isGlow ? "#00D4FF" : "#3B82F6";
  const buildingFill = isGlow ? "#0E1A2E" : "#162338";
  const buildingStroke = isGlow ? "#1A2A4A" : "#1E3355";
  const pathFill = isGlow ? "#0A1018" : "#0D1522";

  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: isGlow ? "#080B14" : "#0D1B2A" }}>
      {showQuotaBanner && (
        <div className="absolute top-20 left-4 right-4 z-30 flex items-center justify-center">
          <div
            className="px-4 py-2 rounded-full text-xs font-semibold"
            style={{ backgroundColor: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#F59E0B" }}
          >
            Preview mode — quota refreshes next month
          </div>
        </div>
      )}

      <svg viewBox="0 0 360 600" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isGlow ? "#00D4FF" : "#3B82F6"} />
            <stop offset="100%" stopColor={isGlow ? "#A855F7" : "#2563EB"} />
          </linearGradient>
          <filter id="mapGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="heat1" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heat2" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.5" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heat3" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="360" height="600" fill={pathFill} />

        {/* Corridors */}
        <rect x="140" y="0" width="80" height="600" fill={isGlow ? "#0C1522" : "#0F1D2D"} />
        <rect x="0" y="250" width="360" height="80" fill={isGlow ? "#0C1522" : "#0F1D2D"} />
        <rect x="0" y="420" width="360" height="60" fill={isGlow ? "#0C1522" : "#0F1D2D"} />

        {/* Main Stage */}
        <rect x="15" y="15" width="115" height="85" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="20" y="20" width="105" height="75" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="72" y="62" textAnchor="middle" fill="white" fontSize="10" fontWeight="600" opacity="0.8">Main Stage</text>
        <text x="72" y="76" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">Hall 1</text>

        {/* Conference Hall */}
        <rect x="230" y="15" width="115" height="85" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="235" y="20" width="105" height="75" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="288" y="58" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" opacity="0.8">Conference</text>
        <text x="288" y="70" textAnchor="middle" fill="white" fontSize="8" opacity="0.8">Hall 3</text>

        {/* Food Court */}
        <rect x="15" y="150" width="115" height="85" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="20" y="155" width="105" height="75" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="72" y="196" textAnchor="middle" fill="white" fontSize="10" fontWeight="600" opacity="0.8">Food Court</text>
        <text x="72" y="210" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">Hall 2</text>

        {/* Gallery */}
        <rect x="230" y="150" width="115" height="85" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="235" y="155" width="105" height="75" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="288" y="196" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" opacity="0.8">Gallery</text>
        <text x="288" y="208" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">East Hall</text>

        {/* Rest Area */}
        <rect x="15" y="340" width="115" height="65" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="20" y="345" width="105" height="55" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="72" y="375" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" opacity="0.8">Rest Area</text>
        <text x="72" y="388" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">West Wing</text>

        {/* Workshop */}
        <rect x="230" y="340" width="115" height="65" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="235" y="345" width="105" height="55" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="288" y="375" textAnchor="middle" fill="white" fontSize="9" fontWeight="600" opacity="0.8">Workshop</text>
        <text x="288" y="388" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">Hall 4</text>

        {/* Registration */}
        <rect x="80" y="490" width="200" height="80" rx="8" fill={buildingFill} stroke={buildingStroke} strokeWidth="1" />
        <rect x="85" y="495" width="190" height="70" rx="6" fill={isGlow ? "#152040" : "#1A2E44"} />
        <text x="180" y="534" textAnchor="middle" fill="white" fontSize="10" fontWeight="600" opacity="0.8">Registration Desk</text>
        <text x="180" y="548" textAnchor="middle" fill="white" fontSize="8" opacity="0.5">Lobby</text>

        {/* Heatmap overlay */}
        {activeLayer === "heatmap" && (
          <>
            <ellipse cx="72" cy="57" rx="70" ry="50" fill="url(#heat1)" />
            <ellipse cx="72" cy="192" rx="55" ry="40" fill="url(#heat2)" />
            <ellipse cx="288" cy="57" rx="50" ry="40" fill="url(#heat3)" />
          </>
        )}

        {/* Route */}
        {isNavigating && (
          <>
            <path
              d="M 180 540 L 180 420 L 180 330 L 180 250 L 72 250 L 72 155"
              stroke="url(#routeGlow)"
              strokeWidth={isGlow ? "4" : "3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.9"
              filter={isGlow ? "url(#mapGlow)" : undefined}
              strokeDasharray={isGlow ? "12 6" : undefined}
            />
            <circle cx="72" cy="57" r="10" fill={isGlow ? "#A855F7" : "#2563EB"} opacity="0.9" />
            <circle cx="72" cy="57" r="16" fill={isGlow ? "#A855F7" : "#2563EB"} opacity="0.2" />
          </>
        )}

        {/* User location */}
        <circle cx="180" cy="540" r="8" fill={routeColor} />
        <circle cx="180" cy="540" r="14" fill={routeColor} opacity="0.25" />
        <circle cx="180" cy="540" r="20" fill={routeColor} opacity="0.1" />
        <text x="180" y="558" textAnchor="middle" fill={routeColor} fontSize="8" fontWeight="600" opacity="0.8">You</text>
      </svg>
    </div>
  );
}
