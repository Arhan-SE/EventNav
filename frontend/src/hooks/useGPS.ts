"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { sendLocation } from "@/lib/websocket";
import { gps } from "@/lib/api";

export interface GPSPosition {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

export interface UseGPSReturn {
  position: GPSPosition | null;
  error: string | null;
  isTracking: boolean;
  startTracking: (eventId?: string) => void;
  stopTracking: () => void;
  permission: PermissionState | "unknown";
}

const SEND_INTERVAL_MS = 5000; // send to server every 5s max

export function useGPS(): UseGPSReturn {
  const [position, setPosition] = useState<GPSPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [permission, setPermission] = useState<PermissionState | "unknown">("unknown");

  const watchIdRef = useRef<number | null>(null);
  const lastSentRef = useRef<number>(0);
  const eventIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window === "undefined" || !navigator.permissions) return;
    navigator.permissions.query({ name: "geolocation" }).then((result) => {
      setPermission(result.state);
      result.addEventListener("change", () => setPermission(result.state));
    });
  }, []);

  const startTracking = useCallback((eventId?: string) => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    eventIdRef.current = eventId;
    setError(null);
    setIsTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const p: GPSPosition = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };
        setPosition(p);

        // Throttle sends to server
        const now = Date.now();
        if (now - lastSentRef.current >= SEND_INTERVAL_MS) {
          lastSentRef.current = now;
          sendLocation(p.lat, p.lng, p.accuracy, eventIdRef.current);
          gps.recordLocation({ lat: p.lat, lng: p.lng, accuracy: p.accuracy, eventId: eventIdRef.current }).catch(() => {});
        }
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("Location permission denied — enable in browser settings");
            break;
          case err.POSITION_UNAVAILABLE:
            setError("Location unavailable");
            break;
          case err.TIMEOUT:
            setError("Location request timed out");
            break;
        }
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      },
    );
  }, []);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return { position, error, isTracking, startTracking, stopTracking, permission };
}
