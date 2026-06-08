"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem("eventnav_admin_token");
    if (saved) setAuthed(true);
  }, []);

  const handleLogin = async () => {
    if (!token.trim()) { setError("Enter admin token"); return; }
    // Validate by hitting the dashboard endpoint
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/admin/dashboard`,
      { headers: { "X-Admin-Token": token.trim() } },
    );
    if (res.ok) {
      sessionStorage.setItem("eventnav_admin_token", token.trim());
      setAuthed(true);
      setError("");
    } else {
      setError("Invalid admin token");
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm p-8 rounded-2xl bg-gray-900 border border-gray-800"
        >
          <div className="text-center mb-6">
            <div className="text-4xl mb-3">🛡️</div>
            <h1 className="text-xl font-bold text-white">EventNav Admin</h1>
            <p className="text-sm text-gray-400 mt-1">Enter your admin token to continue</p>
          </div>

          <div className="space-y-3">
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              placeholder="adm_xxxxxxxxxxxx"
              className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
            />
            {error && <p className="text-red-400 text-xs">{error}</p>}
            <button
              onClick={handleLogin}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
            >
              Access Admin Panel
            </button>
          </div>

          <p className="text-xs text-gray-600 text-center mt-4">
            Token generated at DB seed time. Check backend logs.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-lg">🛡️</span>
          <span className="font-bold text-white">EventNav Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <NavLink href="/admin" label="Dashboard" />
          <NavLink href="/admin/events" label="Events" />
          <NavLink href="/admin/venues" label="Venues" />
          <NavLink href="/admin/users" label="Users" />
          <button
            onClick={() => { sessionStorage.removeItem("eventnav_admin_token"); setAuthed(false); setToken(""); }}
            className="text-xs text-red-400 hover:text-red-300 transition"
          >
            Logout
          </button>
        </div>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="text-sm text-gray-400 hover:text-white transition font-medium">
      {label}
    </a>
  );
}
