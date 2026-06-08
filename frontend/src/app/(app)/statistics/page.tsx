"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { CalendarBlank, ArrowsOut, TrendUp, Users, Clock, Footprints, Path, Trophy } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Badge } from "@/components/ui/badge";
import {
  TOTAL_VISITORS,
  ACTIVE_NOW,
  PEAK_TIME,
  PEAK_CHANGE,
  ZONE_STATS,
  HOURLY_DATA,
  HEATMAP_GRID,
} from "@/lib/demo-data/statistics";
import { formatCountExact, formatCount } from "@/lib/utils";
import { footsteps } from "@/lib/api";

const TABS = ["Today", "This Week", "This Month"] as const;
type Tab = (typeof TABS)[number];

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] } },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

export default function StatisticsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("Today");
  const { isGlow } = useTheme();
  const [myStats, setMyStats] = useState<{ totalSteps: number; totalDistanceKm: number; recentSessions: any[] } | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    footsteps.stats().then(setMyStats).catch(() => null);
    footsteps.leaderboard().then(setLeaderboard).catch(() => []);
  }, []);

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader
        title="Statistics"
        rightSlot={
          <button
            className="w-9 h-9 rounded-xl flex items-center justify-center border"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
          >
            <CalendarBlank size={18} style={{ color: "var(--text-secondary)" }} />
          </button>
        }
      />

      {/* Tab bar */}
      <div className="flex gap-2 px-5 py-3 border-b" style={{ borderColor: "var(--border)" }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150"
            style={{
              backgroundColor: activeTab === tab ? "var(--accent)" : "transparent",
              color: activeTab === tab ? "var(--accent-foreground)" : "var(--text-muted)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <motion.div variants={stagger} initial="initial" animate="animate" className="px-5 py-4 space-y-5">
        {/* My Activity */}
        {myStats && (
          <motion.div variants={fadeUp}>
            <SectionHeader title="My Activity" />
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="rounded-2xl p-4 border flex items-center gap-3" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: isGlow ? "rgba(0,212,255,0.12)" : "rgba(59,130,246,0.12)" }}>
                  <Footprints size={16} style={{ color: isGlow ? "#00D4FF" : "#3B82F6" }} />
                </div>
                <div>
                  <p className="text-base font-bold leading-none" style={{ color: "var(--text-primary)" }}>{myStats.totalSteps.toLocaleString()}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>Total Steps</p>
                </div>
              </div>
              <div className="rounded-2xl p-4 border flex items-center gap-3" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(16,185,129,0.12)" }}>
                  <Path size={16} style={{ color: "#10B981" }} />
                </div>
                <div>
                  <p className="text-base font-bold leading-none" style={{ color: "var(--text-primary)" }}>{myStats.totalDistanceKm.toFixed(2)}km</p>
                  <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>Distance</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step Leaderboard */}
        {leaderboard.length > 0 && (
          <motion.div variants={fadeUp}>
            <SectionHeader title="Step Leaderboard" rightSlot={<Trophy size={16} style={{ color: "#F59E0B" }} />} />
            <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
              {leaderboard.slice(0, 5).map((user, i) => (
                <div key={user.id} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
                  <span className="text-sm font-bold w-5 text-center" style={{ color: i === 0 ? "#F59E0B" : i === 1 ? "#9CA3AF" : i === 2 ? "#92400E" : "var(--text-muted)" }}>
                    {i + 1}
                  </span>
                  <p className="flex-1 text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{user.name}</p>
                  <p className="text-sm font-bold" style={{ color: "var(--text-secondary)" }}>{user.stepCount.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Summary row */}
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3">
          <StatTile
            label="Total People"
            value={formatCountExact(TOTAL_VISITORS)}
            icon={<Users size={16} weight="fill" />}
            accent={isGlow ? "var(--neon-blue)" : "var(--accent)"}
            badge={<Badge variant="live">Live</Badge>}
          />
          <StatTile
            label="Active Now"
            value={formatCount(ACTIVE_NOW)}
            icon={<TrendUp size={16} weight="fill" />}
            accent="#10B981"
          />
          <StatTile
            label="Peak Time"
            value="2–4 PM"
            icon={<Clock size={16} weight="fill" />}
            accent="#F59E0B"
            sub={PEAK_CHANGE}
          />
        </motion.div>

        {/* People Distribution Pie */}
        <motion.div variants={fadeUp}>
          <SectionHeader title="People Distribution" rightSlot={<Badge variant="live">Live</Badge>} />
          <PeopleDistributionChart isGlow={isGlow} />
        </motion.div>

        {/* Heatmap */}
        <motion.div variants={fadeUp}>
          <SectionHeader
            title="Heat Map"
            rightSlot={
              <button>
                <ArrowsOut size={18} style={{ color: "var(--text-muted)" }} />
              </button>
            }
          />
          <VenueHeatmap isGlow={isGlow} />
        </motion.div>

        {/* Peak Time Chart */}
        <motion.div variants={fadeUp}>
          <SectionHeader title="Crowd Over Time" />
          <CrowdBarChart isGlow={isGlow} />
        </motion.div>

        {/* Peak insights */}
        <motion.div variants={fadeUp}>
          <div
            className="rounded-2xl p-4 border"
            style={{
              backgroundColor: isGlow ? "rgba(245,158,11,0.08)" : "rgba(245,158,11,0.06)",
              borderColor: "rgba(245,158,11,0.2)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock size={14} weight="fill" style={{ color: "#F59E0B" }} />
              <span className="text-xs font-semibold" style={{ color: "#F59E0B" }}>Peak Time</span>
            </div>
            <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{PEAK_TIME}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Crowd peaks here — plan your routes accordingly
            </p>
            <div className="flex items-center gap-1 mt-2">
              <TrendUp size={12} style={{ color: "#F59E0B" }} />
              <span className="text-xs font-semibold" style={{ color: "#F59E0B" }}>{PEAK_CHANGE} above average</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function StatTile({
  label, value, icon, accent, badge, sub,
}: {
  label: string; value: string; icon: React.ReactNode; accent: string; badge?: React.ReactNode; sub?: string;
}) {
  return (
    <div
      className="rounded-2xl p-3 border space-y-2"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${accent}18`, color: accent }}>
          {icon}
        </div>
        {badge}
      </div>
      <div>
        <p className="text-base font-bold leading-none" style={{ color: "var(--text-primary)" }}>{value}</p>
        {sub && <p className="text-[10px] font-semibold mt-0.5" style={{ color: accent }}>{sub}</p>}
        <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
      </div>
    </div>
  );
}

function SectionHeader({ title, rightSlot }: { title: string; rightSlot?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{title}</h3>
      {rightSlot}
    </div>
  );
}

function PeopleDistributionChart({ isGlow }: { isGlow: boolean }) {
  const data = ZONE_STATS;

  return (
    <div
      className="rounded-2xl p-4 border"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center gap-4">
        {/* Pie */}
        <div className="relative flex-shrink-0" style={{ width: 120, height: 120 }}>
          <ResponsiveContainer width={120} height={120}>
            <PieChart>
              <Pie
                data={data}
                cx={55}
                cy={55}
                innerRadius={34}
                outerRadius={54}
                dataKey="percentage"
                startAngle={90}
                endAngle={-270}
                strokeWidth={0}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-base font-bold leading-none" style={{ color: "var(--text-primary)" }}>
              {formatCount(TOTAL_VISITORS)}
            </p>
            <p className="text-[9px] mt-0.5" style={{ color: "var(--text-muted)" }}>Total</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-1.5">
          {data.map((zone) => (
            <div key={zone.zone} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: zone.color }} />
                <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                  {zone.zone}
                </span>
              </div>
              <span className="text-[11px] font-bold" style={{ color: "var(--text-primary)" }}>
                {zone.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VenueHeatmap({ isGlow }: { isGlow: boolean }) {
  return (
    <div
      className="rounded-2xl overflow-hidden border"
      style={{ backgroundColor: isGlow ? "#0E1320" : "#0D1B2A", borderColor: "var(--border)" }}
    >
      <div className="grid" style={{ gridTemplateColumns: "repeat(10, 1fr)", gap: "2px", padding: "8px" }}>
        {HEATMAP_GRID.flat().map((cell) => {
          const intensity = cell.intensity;
          let color: string;
          if (intensity > 0.7) color = isGlow ? `rgba(255,0,100,${intensity})` : `rgba(239,68,68,${intensity})`;
          else if (intensity > 0.4) color = isGlow ? `rgba(255,165,0,${intensity * 1.2})` : `rgba(245,158,11,${intensity * 1.2})`;
          else if (intensity > 0.2) color = isGlow ? `rgba(0,212,255,${intensity * 1.5})` : `rgba(59,130,246,${intensity * 1.5})`;
          else color = isGlow ? `rgba(0,212,255,0.08)` : `rgba(59,130,246,0.08)`;

          return (
            <div
              key={`${cell.x}-${cell.y}`}
              className="rounded-sm aspect-square"
              style={{ backgroundColor: color }}
            />
          );
        })}
      </div>
    </div>
  );
}

function CrowdBarChart({ isGlow }: { isGlow: boolean }) {
  const accentColor = isGlow ? "#00D4FF" : "#3B82F6";
  const forecastColor = isGlow ? "#A855F7" : "#8B5CF6";

  const formatHour = (h: number) => {
    if (h === 0) return "8AM";
    if (h === 6) return "2PM";
    if (h === 12) return "8PM";
    return "";
  };

  return (
    <div
      className="rounded-2xl p-4 border"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
    >
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={HOURLY_DATA} barSize={18} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={isGlow ? "rgba(0,212,255,0.06)" : "rgba(255,255,255,0.04)"} vertical={false} />
          <XAxis
            dataKey="hour"
            tickFormatter={formatHour}
            tick={{ fontSize: 10, fill: "var(--text-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: "12px",
              color: "var(--text-primary)",
              fontSize: "12px",
              padding: "8px 12px",
            }}
            formatter={(value: number) => [formatCount(value), "People"]}
            labelFormatter={(l: number) => `${l + 8}:00`}
          />
          <Bar
            dataKey="count"
            radius={[4, 4, 0, 0]}
            fill={accentColor}
            opacity={0.85}
          >
            {HOURLY_DATA.map((entry, i) => (
              <Cell key={i} fill={entry.forecast ? forecastColor : accentColor} opacity={entry.forecast ? 0.5 : 0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-1">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: accentColor }} />
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Actual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm opacity-50" style={{ backgroundColor: forecastColor }} />
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Forecast</span>
        </div>
      </div>
    </div>
  );
}
