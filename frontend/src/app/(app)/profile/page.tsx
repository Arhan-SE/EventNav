"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Gear, MapPin, Star, Trophy, Lightning, Heart, CaretRight, PencilSimple, DownloadSimple, Footprints,
} from "@phosphor-icons/react";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { footsteps, achievements, friends } from "@/lib/api";

const ACHIEVEMENTS = [
  { id: 1, icon: "🎯", name: "First Event", desc: "Attended your first event" },
  { id: 2, icon: "👥", name: "Social Butterfly", desc: "Connected with 5 friends" },
  { id: 3, icon: "🗺️", name: "Explorer", desc: "Visited 10 unique venues" },
  { id: 4, icon: "⚡", name: "Speed Walker", desc: "Navigated 10 routes" },
  { id: 5, icon: "🔥", name: "Festival Pro", desc: "Attended 3 festivals" },
];

const FAVORITE_VENUES = [
  { name: "Main Stage", hall: "Hall 1", visits: 12 },
  { name: "Food Court", hall: "Hall 2", visits: 8 },
  { name: "Conference Hall", hall: "Hall 3", visits: 5 },
];

const stagger = { animate: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } };
const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] } } };

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { isGlow } = useTheme();
  const [stats, setStats] = useState<{ totalSteps: number; totalDistanceKm: number } | null>(null);
  const [friendCount, setFriendCount] = useState<number | null>(null);
  const [earnedAchievements, setEarnedAchievements] = useState<any[]>([]);

  useEffect(() => {
    footsteps.stats().then(setStats).catch(() => null);
    friends.list().then((list: any[]) => setFriendCount(list.length)).catch(() => null);
    achievements.mine().then((list: any[]) => setEarnedAchievements(list.filter((a: any) => a.earnedAt))).catch(() => null);
  }, []);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h1 className="text-[17px] font-semibold" style={{ color: "var(--text-primary)" }}>Profile</h1>
        <Link href="/settings">
          <button
            className="w-9 h-9 rounded-xl flex items-center justify-center border"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
          >
            <Gear size={18} style={{ color: "var(--text-secondary)" }} />
          </button>
        </Link>
      </div>

      <motion.div variants={stagger} initial="initial" animate="animate" className="px-5 py-4 space-y-5">
        {/* Hero */}
        <motion.div variants={fadeUp}>
          <div
            className="rounded-3xl p-5 border text-center"
            style={{
              background: isGlow
                ? "linear-gradient(135deg, rgba(168,85,247,0.12), rgba(0,212,255,0.06))"
                : "linear-gradient(135deg, rgba(37,99,235,0.08), rgba(59,130,246,0.04))",
              borderColor: isGlow ? "rgba(168,85,247,0.15)" : "var(--border)",
            }}
          >
            <div className="flex justify-center mb-3">
              <div className="relative">
                <Avatar src={user?.avatar} name={user?.name ?? "?"} size={72} />
                <div
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2"
                  style={{ backgroundColor: "var(--accent)", borderColor: "var(--bg-base)" }}
                >
                  <Star size={12} weight="fill" className="text-white" />
                </div>
              </div>
            </div>
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{user?.name} {user?.name ? "" : "Explorer"}</h2>
            <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>
              <Trophy size={12} weight="fill" />
              {user?.badgeLevel ?? "Festival Explorer"}
            </span>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3">
          {[
            { icon: <Footprints size={16} weight="fill" />, value: stats ? stats.totalSteps.toLocaleString() : "—", label: "Steps" },
            { icon: <MapPin size={16} weight="fill" />, value: stats ? `${stats.totalDistanceKm.toFixed(1)}km` : "—", label: "Walked" },
            { icon: <Heart size={16} weight="fill" />, value: friendCount !== null ? String(friendCount) : "—", label: "Friends" },
          ].map(({ icon, value, label }) => (
            <div key={label} className="rounded-2xl p-4 border text-center" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
              <div className="flex justify-center mb-1.5" style={{ color: "var(--accent)" }}>{icon}</div>
              <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{value}</p>
              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{label}</p>
            </div>
          ))}
        </motion.div>

        {/* Achievement Badges */}
        <motion.div variants={fadeUp}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Achievements</h3>
          <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            {(earnedAchievements.length > 0 ? earnedAchievements : ACHIEVEMENTS.map(a => ({ key: a.id, icon: a.icon, title: a.name }))).map((a: any) => (
              <div key={a.key ?? a.id} className="flex-shrink-0 flex flex-col items-center gap-1.5 w-16">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
                >
                  {a.icon}
                </div>
                <p className="text-[9px] text-center leading-tight" style={{ color: "var(--text-muted)" }}>{a.title ?? a.name}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Favorite Venues */}
        <motion.div variants={fadeUp}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Favorite Venues</h3>
          <div className="space-y-2">
            {FAVORITE_VENUES.map((venue) => (
              <div key={venue.name} className="flex items-center gap-3 p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--accent-light)" }}>
                  <MapPin size={16} weight="fill" style={{ color: "var(--accent)" }} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{venue.name}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{venue.hall} · {venue.visits} visits</p>
                </div>
                <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
          <button
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-transform active:scale-[0.97]"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
          >
            <PencilSimple size={16} />
            Edit Profile
          </button>
          <button
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border text-sm font-semibold transition-transform active:scale-[0.97]"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
          >
            <DownloadSimple size={16} />
            Export Data
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
