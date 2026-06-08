"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Pencil, Trash, Plus, X } from "@phosphor-icons/react";

function adminFetch(path: string, options?: RequestInit) {
  const token = sessionStorage.getItem("eventnav_admin_token") ?? "";
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  return fetch(`${base}/api/v1/admin${path}`, {
    ...options,
    headers: { "X-Admin-Token": token, "Content-Type": "application/json", ...options?.headers },
  });
}

interface Venue {
  id: string;
  name: string;
  address: string;
  lat: number | null;
  lng: number | null;
  mapboxStyleId: string | null;
  _count?: { events: number };
}

const EMPTY_FORM = {
  name: "", address: "", lat: "", lng: "", mapboxStyleId: "", mapData: "{}",
};

export default function AdminVenues() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Venue | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [jsonError, setJsonError] = useState("");

  const load = async () => {
    const res = await adminFetch("/venues").then(r => r.json());
    setVenues(res ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setJsonError(""); setShowForm(true); };
  const openEdit = (v: Venue) => {
    setEditing(v);
    setForm({
      name: v.name, address: v.address,
      lat: v.lat?.toString() ?? "", lng: v.lng?.toString() ?? "",
      mapboxStyleId: v.mapboxStyleId ?? "", mapData: "{}",
    });
    setJsonError("");
    setShowForm(true);
  };

  const save = async () => {
    if (!form.name || !form.address) return;
    try { JSON.parse(form.mapData); } catch { setJsonError("Invalid JSON in Map Data"); return; }
    setJsonError("");
    setSaving(true);
    const body = JSON.stringify({
      name: form.name, address: form.address,
      lat: form.lat ? parseFloat(form.lat) : null,
      lng: form.lng ? parseFloat(form.lng) : null,
      mapboxStyleId: form.mapboxStyleId || null,
      mapData: JSON.parse(form.mapData),
    });
    if (editing) {
      await adminFetch(`/venues/${editing.id}`, { method: "PUT", body });
    } else {
      await adminFetch("/venues", { method: "POST", body });
    }
    setSaving(false);
    setShowForm(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this venue? All events will be removed too.")) return;
    await adminFetch(`/venues/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Venues</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
        >
          <Plus size={16} />
          New Venue
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 animate-pulse">Loading…</p>
      ) : (
        <div className="space-y-3">
          {venues.map((v, i) => (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="p-4 rounded-2xl border border-gray-800 bg-gray-900 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">{v.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">{v.address}</p>
                <div className="flex gap-4 mt-1.5 text-xs text-gray-500">
                  {v.lat && v.lng && <span>📍 {v.lat.toFixed(4)}, {v.lng.toFixed(4)}</span>}
                  {v.mapboxStyleId && <span>🗺 Mapbox style configured</span>}
                  {v._count && <span>{v._count.events} event{v._count.events !== 1 ? "s" : ""}</span>}
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(v)}
                  className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition"
                >
                  <Pencil size={14} className="text-gray-300" />
                </button>
                <button
                  onClick={() => remove(v.id)}
                  className="p-2 rounded-lg bg-red-900/30 hover:bg-red-900/50 transition"
                >
                  <Trash size={14} className="text-red-400" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg bg-gray-900 rounded-2xl border border-gray-700 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">{editing ? "Edit Venue" : "New Venue"}</h2>
              <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Venue Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={form.lat}
                    onChange={e => setForm(p => ({ ...p, lat: e.target.value }))}
                    placeholder="51.5080"
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={form.lng}
                    onChange={e => setForm(p => ({ ...p, lng: e.target.value }))}
                    placeholder="-0.0245"
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Mapbox Style ID{" "}
                  <span className="text-gray-600">(e.g. mapbox://styles/mapbox/dark-v11)</span>
                </label>
                <input
                  type="text"
                  value={form.mapboxStyleId}
                  onChange={e => setForm(p => ({ ...p, mapboxStyleId: e.target.value }))}
                  placeholder="mapbox://styles/mapbox/dark-v11"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Map Data{" "}
                  <span className="text-gray-600">(GeoJSON or custom JSON for indoor map)</span>
                </label>
                <textarea
                  rows={5}
                  value={form.mapData}
                  onChange={e => { setForm(p => ({ ...p, mapData: e.target.value })); setJsonError(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition font-mono text-xs"
                />
                {jsonError && <p className="text-red-400 text-xs mt-1">{jsonError}</p>}
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-300 text-sm hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save Venue"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
