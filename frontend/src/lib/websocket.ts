"use client";

import { io, Socket } from "socket.io-client";
import { auth } from "./api";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket || !socket.connected) {
    const token = auth.getToken();
    socket = io(WS_URL, {
      auth: { token },
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socket.on("connect", () => {
      console.log("[WS] Connected:", socket?.id);
      socket?.emit("subscribe_crowd_alerts");
    });

    socket.on("disconnect", (reason) => {
      console.log("[WS] Disconnected:", reason);
    });

    socket.on("connect_error", (err) => {
      console.warn("[WS] Connection error:", err.message);
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

// ─── Location Broadcasting ────────────────────────────────────────────────────

export function sendLocation(lat: number, lng: number, accuracy?: number, eventId?: string) {
  const s = getSocket();
  if (s.connected) {
    s.emit("update_location", { lat, lng, accuracy, eventId });
  }
}

// ─── Step Sync ────────────────────────────────────────────────────────────────

export function syncSteps(steps: number, distanceM: number) {
  const s = getSocket();
  if (s.connected) {
    s.emit("sync_steps", { steps, distanceM });
  }
}

// ─── Event Listeners ─────────────────────────────────────────────────────────

export function onFriendLocation(
  cb: (data: { friendId: string; lat: number; lng: number; timestamp: string }) => void,
): () => void {
  const s = getSocket();
  s.on("friend_location_update", cb);
  return () => s.off("friend_location_update", cb);
}

export function onCrowdUpdate(
  cb: (data: { locationId: string; density: number; timestamp: string }) => void,
): () => void {
  const s = getSocket();
  s.on("crowd_density_changed", cb);
  return () => s.off("crowd_density_changed", cb);
}

export function onNotification(
  cb: (data: { id: string; title: string; message: string; type: string }) => void,
): () => void {
  const s = getSocket();
  s.on("notification", cb);
  return () => s.off("notification", cb);
}
