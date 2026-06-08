"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trash } from "@phosphor-icons/react";

function adminFetch(path: string, options?: RequestInit) {
  const token = sessionStorage.getItem("eventnav_admin_token") ?? "";
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  return fetch(`${base}/api/v1/admin${path}`, {
    ...options,
    headers: { "X-Admin-Token": token, "Content-Type": "application/json", ...options?.headers },
  });
}

type Role = "USER" | "ORGANIZER" | "ADMIN";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  stepCount: number;
  eventsAttended: number;
  createdAt: string;
  _count: { friends: number };
}

const ROLES: Role[] = ["USER", "ORGANIZER", "ADMIN"];

const ROLE_BADGE: Record<Role, string> = {
  USER: "bg-gray-700 text-gray-300",
  ORGANIZER: "bg-purple-900/50 text-purple-300",
  ADMIN: "bg-red-900/40 text-red-300",
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  const load = async (p = page) => {
    setLoading(true);
    const res = await adminFetch(`/users?page=${p}&limit=${LIMIT}`).then(r => r.json());
    setUsers(res.users ?? []);
    setTotal(res.total ?? 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [page]);

  const changeRole = async (userId: string, role: Role) => {
    await adminFetch(`/users/${userId}/role`, { method: "PUT", body: JSON.stringify({ role }) });
    load();
  };

  const deleteUser = async (userId: string, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    await adminFetch(`/users/${userId}`, { method: "DELETE" });
    load();
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-0.5">{total} total accounts</p>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <p className="text-gray-400 animate-pulse">Loading…</p>
      ) : (
        <>
          <div className="rounded-2xl border border-gray-800 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50">
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">User</th>
                  <th className="text-left px-4 py-3 text-gray-400 font-medium">Role</th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium">Steps</th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium">Events</th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium">Friends</th>
                  <th className="text-right px-4 py-3 text-gray-400 font-medium">Joined</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-gray-800/50 bg-gray-900 hover:bg-gray-800/50 transition"
                  >
                    <td className="px-4 py-3">
                      <p className="text-white font-medium">{user.name}</p>
                      <p className="text-gray-500 text-xs">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={user.role}
                        onChange={e => changeRole(user.id, e.target.value as Role)}
                        className={`text-xs px-2 py-1 rounded-lg border border-transparent outline-none cursor-pointer ${ROLE_BADGE[user.role]} bg-transparent`}
                      >
                        {ROLES.map(r => (
                          <option key={r} value={r} className="bg-gray-900 text-white">{r}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-300">
                      {user.stepCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-300">
                      {user.eventsAttended}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-300">
                      {user._count?.friends ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => deleteUser(user.id, user.name)}
                        className="p-1.5 rounded-lg bg-red-900/20 hover:bg-red-900/40 transition"
                      >
                        <Trash size={13} className="text-red-400" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg text-sm text-gray-400 hover:text-white disabled:opacity-30 transition"
              >
                ← Prev
              </button>
              <span className="text-gray-400 text-sm">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg text-sm text-gray-400 hover:text-white disabled:opacity-30 transition"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
