"use client";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const API = `${BASE}/api/v1`;

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("eventnav_access_token");
}

function setTokens(access: string, refresh: string) {
  localStorage.setItem("eventnav_access_token", access);
  localStorage.setItem("eventnav_refresh_token", refresh);
}

function clearTokens() {
  localStorage.removeItem("eventnav_access_token");
  localStorage.removeItem("eventnav_refresh_token");
}

async function refreshTokens(): Promise<boolean> {
  const refresh = localStorage.getItem("eventnav_refresh_token");
  if (!refresh) return false;
  try {
    const res = await fetch(`${API}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: refresh }),
    });
    if (!res.ok) { clearTokens(); return false; }
    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> ?? {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });

  if (res.status === 401 && retry) {
    const ok = await refreshTokens();
    if (ok) return request<T>(path, options, false);
    clearTokens();
    throw new Error("Session expired — please log in again");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message ?? "Request failed");
  }

  return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
  register: (data: { email: string; name: string; password: string }) =>
    request<{ user: any; accessToken: string; refreshToken: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }).then((r) => { setTokens(r.accessToken, r.refreshToken); return r; }),

  login: (data: { email: string; password: string }) =>
    request<{ user: any; accessToken: string; refreshToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }).then((r) => { setTokens(r.accessToken, r.refreshToken); return r; }),

  logout: () => request("/auth/logout", { method: "POST" }).finally(clearTokens),

  me: () => request<any>("/auth/me"),

  updateProfile: (data: { name?: string; bio?: string; avatar?: string }) =>
    request<any>("/auth/profile", { method: "PUT", body: JSON.stringify(data) }),

  isLoggedIn: () => Boolean(getToken()),
  getToken,
  setTokens,
  clearTokens,
};

// ─── Events ──────────────────────────────────────────────────────────────────

export const events = {
  all: () => request<any[]>("/events"),
  upcoming: () => request<any[]>("/events/list/upcoming"),
  one: (id: string) => request<any>(`/events/${id}`),
  mine: () => request<any[]>("/events/user/mine"),
  join: (id: string) => request<any>(`/events/${id}/join`, { method: "POST" }),
  leave: (id: string) => request<any>(`/events/${id}/leave`, { method: "POST" }),
  attendees: (id: string) => request<any[]>(`/events/${id}/attendees`),
};

// ─── Friends ─────────────────────────────────────────────────────────────────

export const friends = {
  list: () => request<any[]>("/friends"),
  remove: (friendId: string) => request<any>(`/friends/${friendId}`, { method: "DELETE" }),
  sendRequest: (email: string) =>
    request<any>("/friends/requests", { method: "POST", body: JSON.stringify({ email }) }),
  pendingRequests: () => request<any[]>("/friends/requests/pending"),
  sentRequests: () => request<any[]>("/friends/requests/sent"),
  acceptRequest: (id: string) =>
    request<any>(`/friends/requests/${id}/accept`, { method: "POST" }),
  declineRequest: (id: string) =>
    request<any>(`/friends/requests/${id}/decline`, { method: "POST" }),
  shareLocation: (data: { recipientId: string; shareType: "30M" | "1H" | "4H" | "EVENT" }) =>
    request<any>("/friends/share", { method: "POST", body: JSON.stringify(data) }),
  liveFriends: () => request<any[]>("/friends/live"),
  revokeShare: (recipientId: string) =>
    request<any>("/friends/revoke", { method: "POST", body: JSON.stringify({ recipientId }) }),
  qrToken: () => request<{ token: string; qrUrl: string }>("/friends/qr-token"),
  scanQr: (token: string) =>
    request<any>("/friends/qr-scan", { method: "POST", body: JSON.stringify({ token }) }),
};

// ─── Navigation ───────────────────────────────────────────────────────────────

export const navigation = {
  route: (data: {
    venueId: string;
    startNodeId: string;
    endNodeId: string;
    avoidCrowds?: boolean;
    accessibleOnly?: boolean;
  }) => request<any>("/navigation/route", { method: "POST", body: JSON.stringify(data) }),

  emergencyExit: (venueId: string, currentLocId: string, accessibleOnly = false) =>
    request<any>(
      `/navigation/emergency?venueId=${venueId}&currentLocId=${currentLocId}&accessibleOnly=${accessibleOnly}`,
    ),
};

// ─── GPS ──────────────────────────────────────────────────────────────────────

export const gps = {
  recordLocation: (data: { lat: number; lng: number; accuracy?: number; eventId?: string }) =>
    request<any>("/gps/location", { method: "POST", body: JSON.stringify(data) }),
  heatmap: (sw: [number, number], ne: [number, number]) =>
    request<any[]>(
      `/gps/heatmap?swLat=${sw[0]}&swLng=${sw[1]}&neLat=${ne[0]}&neLng=${ne[1]}`,
    ),
};

// ─── Footsteps ────────────────────────────────────────────────────────────────

export const footsteps = {
  startSession: (eventId?: string) =>
    request<{ sessionId: string }>("/footsteps/sessions", {
      method: "POST",
      body: JSON.stringify({ eventId }),
    }),
  updateSession: (sessionId: string, steps: number, distanceM: number) =>
    request<any>(`/footsteps/sessions/${sessionId}`, {
      method: "PATCH",
      body: JSON.stringify({ steps, distanceM }),
    }),
  endSession: (sessionId: string, steps: number, distanceM: number) =>
    request<any>(`/footsteps/sessions/${sessionId}/end`, {
      method: "POST",
      body: JSON.stringify({ steps, distanceM }),
    }),
  stats: () => request<any>("/footsteps/stats"),
  leaderboard: () => request<any[]>("/footsteps/leaderboard"),
};

// ─── Achievements ─────────────────────────────────────────────────────────────

export const achievements = {
  mine: () => request<any[]>("/achievements"),
};

// ─── Statistics ───────────────────────────────────────────────────────────────

export const statistics = {
  crowds: () => request<any[]>("/statistics/crowds"),
  heatmap: () => request<any[]>("/statistics/heatmap"),
  forecast: (locationId: string, hours = 1) =>
    request<any>(`/statistics/forecast/${locationId}?hours=${hours}`),
};
