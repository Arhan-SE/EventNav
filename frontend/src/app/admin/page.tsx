"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface DashStats {
  totalUsers: number;
  totalEvents: number;
  totalVenues: number;
  activeLocationShares: number;
  activeUsersLast30min: number;
  topStepper: { name: string; stepCount: number } | null;
}

function adminFetch(path: string, options?: RequestInit) {
  const token = sessionStorage.getItem("eventnav_admin_token") ?? "";
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  return fetch(`${base}/api/v1/admin${path}`, {
    ...options,
    headers: { "X-Admin-Token": token, "Content-Type": "application/json", ...options?.headers },
  });
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch("/dashboard")
      .then(r => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const statCards = stats ? [
    { label: "Total Users", value: stats.totalUsers, icon: "👤", color: "#3B82F6" },
    { label: "Total Events", value: stats.totalEvents, icon: "🎪", color: "#8B5CF6" },
    { label: "Total Venues", value: stats.totalVenues, icon: "🏛️", color: "#10B981" },
    { label: "Active GPS Shares", value: stats.activeLocationShares, icon: "📍", color: "#F59E0B" },
    { label: "Active (last 30m)", value: stats.activeUsersLast30min, icon: "🟢", color: "#06B6D4" },
  ] : [];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">EventNav platform overview</p>
      </div>

      {loading ? (
        <div className="text-gray-400 animate-pulse">Loading stats…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {statCards.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-5 rounded-2xl border border-gray-800 bg-gray-900"
              >
                <div className="text-2xl mb-2">{card.icon}</div>
                <div className="text-3xl font-bold" style={{ color: card.color }}>{card.value}</div>
                <div className="text-xs text-gray-400 mt-1">{card.label}</div>
              </motion.div>
            ))}
          </div>

          {stats?.topStepper && (
            <div className="p-5 rounded-2xl border border-gray-800 bg-gray-900 max-w-sm">
              <h3 className="text-sm font-semibold text-gray-300 mb-2">🏆 Top Walker</h3>
              <p className="text-white font-bold">{stats.topStepper.name}</p>
              <p className="text-gray-400 text-sm">{stats.topStepper.stepCount.toLocaleString()} steps</p>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { href: "/admin/events", label: "Manage Events", desc: "Create, edit, and delete events", icon: "🎪" },
              { href: "/admin/venues", label: "Manage Venues", desc: "Upload venue maps and Mapbox configs", icon: "🏛️" },
              { href: "/admin/users", label: "Manage Users", desc: "View users, change roles, delete accounts", icon: "👤" },
            ].map(item => (
              <a
                key={item.href}
                href={item.href}
                className="p-5 rounded-2xl border border-gray-800 bg-gray-900 hover:border-gray-600 transition group"
              >
                <div className="text-2xl mb-3">{item.icon}</div>
                <h3 className="text-white font-semibold group-hover:text-blue-400 transition">{item.label}</h3>
                <p className="text-gray-400 text-xs mt-1">{item.desc}</p>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
