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

interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  startTime: string;
  endTime: string;
  imageUrl?: string;
  maxAttendees: number;
  venueId: string;
  venue: { name: string };
  _count: { attendees: number };
}

interface Venue {
  id: string;
  name: string;
}

const EMPTY_FORM = {
  title: "", description: "", location: "", startTime: "", endTime: "",
  imageUrl: "", maxAttendees: 1000, venueId: "",
};

export default function AdminEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [evRes, vnRes] = await Promise.all([
      adminFetch("/events?limit=50").then(r => r.json()),
      adminFetch("/venues").then(r => r.json()),
    ]);
    setEvents(evRes.events ?? []);
    setVenues(vnRes ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (ev: Event) => {
    setEditing(ev);
    setForm({
      title: ev.title, description: ev.description, location: ev.location,
      startTime: ev.startTime.slice(0, 16), endTime: ev.endTime.slice(0, 16),
      imageUrl: ev.imageUrl ?? "", maxAttendees: ev.maxAttendees, venueId: ev.venueId,
    });
    setShowForm(true);
  };

  const save = async () => {
    if (!form.title || !form.venueId || !form.startTime || !form.endTime) return;
    setSaving(true);
    const body = JSON.stringify(form);
    if (editing) {
      await adminFetch(`/events/${editing.id}`, { method: "PUT", body });
    } else {
      await adminFetch("/events", { method: "POST", body });
    }
    setSaving(false);
    setShowForm(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    await adminFetch(`/events/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Events</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition"
        >
          <Plus size={16} />
          New Event
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 animate-pulse">Loading…</p>
      ) : (
        <div className="space-y-3">
          {events.map((ev, i) => (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="p-4 rounded-2xl border border-gray-800 bg-gray-900 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold truncate">{ev.title}</p>
                <p className="text-gray-400 text-xs mt-0.5">{ev.venue?.name} · {ev.location}</p>
                <p className="text-gray-500 text-xs mt-1">
                  {new Date(ev.startTime).toLocaleString()} → {new Date(ev.endTime).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                <span>{ev._count?.attendees ?? 0}/{ev.maxAttendees}</span>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(ev)}
                  className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition"
                >
                  <Pencil size={14} className="text-gray-300" />
                </button>
                <button
                  onClick={() => remove(ev.id)}
                  className="p-2 rounded-lg bg-red-900/30 hover:bg-red-900/50 transition"
                >
                  <Trash size={14} className="text-red-400" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Event form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg bg-gray-900 rounded-2xl border border-gray-700 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white">{editing ? "Edit Event" : "New Event"}</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {[
                { key: "title", label: "Title", type: "text" },
                { key: "description", label: "Description", type: "text" },
                { key: "location", label: "Location Node ID", type: "text" },
                { key: "imageUrl", label: "Image URL (optional)", type: "url" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs text-gray-400 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    value={(form as any)[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Start Time</label>
                  <input
                    type="datetime-local"
                    value={form.startTime}
                    onChange={e => setForm(p => ({ ...p, startTime: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">End Time</label>
                  <input
                    type="datetime-local"
                    value={form.endTime}
                    onChange={e => setForm(p => ({ ...p, endTime: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Max Attendees</label>
                <input
                  type="number"
                  value={form.maxAttendees}
                  onChange={e => setForm(p => ({ ...p, maxAttendees: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Venue</label>
                <select
                  value={form.venueId}
                  onChange={e => setForm(p => ({ ...p, venueId: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:border-blue-500 transition"
                >
                  <option value="">Select venue…</option>
                  {venues.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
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
                {saving ? "Saving…" : "Save Event"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
