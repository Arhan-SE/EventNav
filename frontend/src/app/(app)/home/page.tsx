"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Bell,
  NavigationArrow,
  UsersThree,
  ChartPie,
  QrCode,
  MapPin,
  CaretRight,
  Clock,
  Lightning,
} from "@phosphor-icons/react";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { SearchBar } from "@/components/layout/SearchBar";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { POPULAR_LOCATIONS } from "@/lib/demo-data/venue";
import { UPCOMING_EVENT } from "@/lib/demo-data/events";
import { NEARBY_FRIENDS } from "@/lib/demo-data/friends";
import { ACTIVE_NOW, TOTAL_VISITORS } from "@/lib/demo-data/statistics";
import { isMapboxConfigured } from "@/lib/mapbox";
import { formatCountExact, formatDistance, timeUntil, crowdLevelLabel } from "@/lib/utils";

const MiniMapboxMap = dynamic(() => import("@/components/map/MiniMapboxMap"), {
  ssr: false,
  loading: () => null,
});

const QUICK_ACTIONS = [
  { label: "Navigate", Icon: NavigationArrow, href: "/map", color: "#2563EB" },
  { label: "Friends", Icon: UsersThree, href: "/friends", color: "#7C3AED" },
  { label: "Stats", Icon: ChartPie, href: "/statistics", color: "#10B981" },
  { label: "Scan QR", Icon: QrCode, href: "/friends/qr", color: "#F59E0B" },
];

const stagger = {
  animate: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] } },
};

export default function HomePage() {
  const { user } = useAuthStore();
  const { isGlow } = useTheme();

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="px-5 pt-4 pb-4 space-y-5">
      {/* Header */}
      <motion.div variants={fadeUp} className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            Welcome to EventNav
          </p>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            Hello, {user?.name} 👋
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/profile">
            <button
              className="relative w-10 h-10 rounded-xl flex items-center justify-center border"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
            >
              <Bell size={18} style={{ color: "var(--text-secondary)" }} />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500" />
            </button>
          </Link>
          <Link href="/profile">
            <Avatar src={user?.avatar} name={user?.name} size={40} />
          </Link>
        </div>
      </motion.div>

      {/* Search */}
      <motion.div variants={fadeUp}>
        <SearchBar />
      </motion.div>

      {/* Venue Map Preview */}
      <motion.div variants={fadeUp}>
        <VenueMapPreview isGlow={isGlow} />
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={fadeUp}>
        <div className="grid grid-cols-4 gap-3">
          {QUICK_ACTIONS.map(({ label, Icon, href, color }) => (
            <Link key={label} href={href}>
              <motion.div
                whileTap={{ scale: 0.93 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="flex flex-col items-center gap-2"
              >
                <div
                  className="w-full aspect-square rounded-2xl flex items-center justify-center"
                  style={{
                    backgroundColor: isGlow
                      ? `${color}18`
                      : `${color}12`,
                    border: `1px solid ${color}25`,
                  }}
                >
                  <Icon size={24} weight="fill" style={{ color }} />
                </div>
                <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                  {label}
                </span>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Crowd Status */}
      <motion.div variants={fadeUp}>
        <CrowdStatusBanner activeNow={ACTIVE_NOW} totalToday={TOTAL_VISITORS} isGlow={isGlow} />
      </motion.div>

      {/* Upcoming Event */}
      <motion.div variants={fadeUp}>
        <UpcomingEventCard isGlow={isGlow} />
      </motion.div>

      {/* Nearby Friends */}
      {NEARBY_FRIENDS.length > 0 && (
        <motion.div variants={fadeUp}>
          <NearbyFriendsStrip />
        </motion.div>
      )}

      {/* Popular Locations */}
      <motion.div variants={fadeUp}>
        <PopularLocations />
      </motion.div>
    </motion.div>
  );
}

function VenueMapPreview({ isGlow }: { isGlow: boolean }) {
  const [useMapbox, setUseMapbox] = useState(false);

  useEffect(() => {
    setUseMapbox(isMapboxConfigured());
  }, []);

  return (
    <Link href="/map">
      <div
        className="relative rounded-2xl overflow-hidden h-36 border"
        style={{
          backgroundColor: isGlow ? "#0E1320" : "#0D1B2A",
          borderColor: "var(--border)",
        }}
      >
        {/* Mapbox mini map — real outdoor context */}
        {useMapbox && <MiniMapboxMap />}

        {/* SVG fallback (shown when no token, or as placeholder while tiles load) */}
        {!useMapbox && (
        <svg className="absolute inset-0 w-full h-full opacity-80" viewBox="0 0 320 144" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isGlow ? "#00D4FF" : "#3B82F6"} />
              <stop offset="100%" stopColor={isGlow ? "#A855F7" : "#2563EB"} />
            </linearGradient>
          </defs>
          {/* Buildings */}
          <rect x="20" y="15" width="60" height="40" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />
          <rect x="25" y="20" width="50" height="30" rx="3" fill={isGlow ? "#222B55" : "#1E3A52"} />
          <rect x="100" y="10" width="80" height="55" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />
          <rect x="105" y="15" width="70" height="45" rx="3" fill={isGlow ? "#222B55" : "#1E3A52"} />
          <rect x="200" y="20" width="100" height="45" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />
          <rect x="205" y="25" width="90" height="35" rx="3" fill={isGlow ? "#222B55" : "#1E3A52"} />
          <rect x="30" y="85" width="80" height="45" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />
          <rect x="35" y="90" width="70" height="35" rx="3" fill={isGlow ? "#222B55" : "#1E3A52"} />
          <rect x="140" y="90" width="65" height="45" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />
          <rect x="230" y="85" width="80" height="45" rx="4" fill={isGlow ? "#1A2040" : "#1A2E44"} opacity="0.9" />

          {/* Route */}
          <path
            d="M 160 132 L 160 75 L 200 75 L 200 35 L 250 35"
            stroke="url(#routeGrad)"
            strokeWidth={isGlow ? "3" : "2.5"}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={isGlow ? "8 4" : "none"}
            fill="none"
            opacity="0.9"
          />

          {/* User location */}
          <circle cx="160" cy="132" r="6" fill={isGlow ? "#00D4FF" : "#3B82F6"} opacity="0.9" />
          <circle cx="160" cy="132" r="10" fill={isGlow ? "#00D4FF" : "#3B82F6"} opacity="0.2" />

          {/* Destination */}
          <circle cx="250" cy="35" r="5" fill={isGlow ? "#A855F7" : "#2563EB"} />
          <text x="258" y="30" fill="white" fontSize="8" fontWeight="600" opacity="0.9">Main Stage</text>

          {/* Labels */}
          <text x="50" y="42" fill="white" fontSize="7" fontWeight="500" opacity="0.6" textAnchor="middle">Hall 2</text>
          <text x="140" y="40" fill="white" fontSize="7" fontWeight="500" opacity="0.6" textAnchor="middle">Hall 1</text>
          <text x="70" y="115" fill="white" fontSize="7" fontWeight="500" opacity="0.6" textAnchor="middle">Food Court</text>
          <text x="172" y="115" fill="white" fontSize="7" fontWeight="500" opacity="0.6" textAnchor="middle">Hall 3</text>
        </svg>
        )}

        {/* Overlay bottom — always shown on top of whichever map renderer is active */}
        <div
          className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between z-10"
          style={{
            background: `linear-gradient(to top, ${isGlow ? "rgba(8,11,20,0.95)" : "rgba(13,27,42,0.9)"} 0%, transparent 100%)`,
          }}
        >
          <div className="flex items-center gap-2">
            <MapPin size={14} weight="fill" style={{ color: "var(--accent)" }} />
            <span className="text-xs font-medium text-white">Event Central, Hall 3</span>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: "var(--accent)" }}>
            Live
          </span>
        </div>
      </div>
    </Link>
  );
}

function CrowdStatusBanner({ activeNow, totalToday, isGlow }: { activeNow: number; totalToday: number; isGlow: boolean }) {
  const pct = Math.round((activeNow / totalToday) * 100);

  return (
    <div
      className="rounded-2xl p-4 border"
      style={{
        backgroundColor: isGlow ? "rgba(0,212,255,0.06)" : "var(--bg-surface)",
        borderColor: isGlow ? "rgba(0,212,255,0.15)" : "var(--border)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Lightning size={16} weight="fill" style={{ color: isGlow ? "var(--neon-blue)" : "var(--accent)" }} />
          <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>Live Crowd Status</span>
        </div>
        <Badge variant="live">Live</Badge>
      </div>

      <div className="flex items-end justify-between mb-2">
        <div>
          <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            {formatCountExact(activeNow)}
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            of {formatCountExact(totalToday)} today
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold" style={{ color: "var(--crowd-moderate)" }}>{pct}% capacity</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Moderate</p>
        </div>
      </div>

      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--border)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: isGlow ? "var(--neon-blue)" : "var(--crowd-moderate)" }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.23, 1, 0.32, 1], delay: 0.3 }}
        />
      </div>
    </div>
  );
}

function UpcomingEventCard({ isGlow }: { isGlow: boolean }) {
  const evt = UPCOMING_EVENT;
  const until = timeUntil(evt.startTime);

  return (
    <Link href={`/events/${evt.id}`}>
      <div
        className="rounded-2xl p-4 border relative overflow-hidden"
        style={{
          background: isGlow
            ? "linear-gradient(135deg, rgba(168,85,247,0.15) 0%, rgba(0,212,255,0.08) 100%)"
            : "linear-gradient(135deg, rgba(37,99,235,0.12) 0%, rgba(59,130,246,0.06) 100%)",
          borderColor: isGlow ? "rgba(168,85,247,0.2)" : "rgba(37,99,235,0.2)",
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Clock size={13} style={{ color: "var(--accent)" }} />
          <span className="text-xs font-semibold" style={{ color: "var(--accent)" }}>
            Up next · {until}
          </span>
        </div>
        <h3 className="font-bold text-sm leading-tight mb-1" style={{ color: "var(--text-primary)" }}>
          {evt.title}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <MapPin size={12} style={{ color: "var(--text-muted)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{evt.venueName}</span>
          </div>
          <Badge variant="crowd" crowdLevel={evt.crowdLevel}>
            {crowdLevelLabel(evt.crowdLevel)}
          </Badge>
        </div>
      </div>
    </Link>
  );
}

function NearbyFriendsStrip() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Friends Nearby
        </span>
        <Link href="/friends" className="text-xs font-medium flex items-center gap-0.5" style={{ color: "var(--accent)" }}>
          See All <CaretRight size={12} />
        </Link>
      </div>
      <div className="flex items-center gap-2">
        {NEARBY_FRIENDS.slice(0, 4).map((f) => (
          <div key={f.id} className="flex flex-col items-center gap-1.5">
            <div className="relative">
              <Avatar src={f.avatar} name={f.name} size={44} />
              {f.status === "sharing" && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 bg-[#10B981]" style={{ borderColor: "var(--bg-base)" }} />
              )}
            </div>
            <span className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>
              {f.name.split(" ")[0]}
            </span>
          </div>
        ))}
        <div className="flex flex-col items-center gap-1.5 ml-1">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center border-2 border-dashed"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <span className="text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
              +{NEARBY_FRIENDS.length}
            </span>
          </div>
          <span className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>More</span>
        </div>
      </div>
    </div>
  );
}

function PopularLocations() {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Popular Locations
        </span>
        <Link href="/map" className="text-xs font-medium flex items-center gap-0.5" style={{ color: "var(--accent)" }}>
          See All <CaretRight size={12} />
        </Link>
      </div>
      <div className="space-y-2">
        {POPULAR_LOCATIONS.map((loc) => (
          <Link key={loc.id} href="/map">
            <div
              className="flex items-center justify-between p-3 rounded-xl border transition-transform active:scale-[0.98]"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: "var(--accent-light)" }}
                >
                  <MapPin size={16} weight="fill" style={{ color: "var(--accent)" }} />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {loc.name}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{loc.hall}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                  {formatDistance(loc.distance)}
                </span>
                <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
