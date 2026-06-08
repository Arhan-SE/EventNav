"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { syncSteps } from "@/lib/websocket";
import { footsteps } from "@/lib/api";

export interface StepCounterState {
  steps: number;
  distanceM: number;
  isActive: boolean;
  isSupported: boolean;
  sessionId: string | null;
  start: (eventId?: string) => void;
  stop: () => void;
  reset: () => void;
}

// DeviceMotionEvent step detection constants
const STEP_THRESHOLD = 12; // m/s² acceleration magnitude threshold
const STEP_DEBOUNCE_MS = 300; // minimum ms between steps
const STRIDE_LENGTH_M = 0.75; // average stride length in meters
const SYNC_INTERVAL_MS = 10000; // sync to server every 10s

export function useStepCounter(): StepCounterState {
  const [steps, setSteps] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const lastStepTimeRef = useRef<number>(0);
  const stepsRef = useRef<number>(0);
  const lastSyncRef = useRef<number>(0);

  useEffect(() => {
    setIsSupported(typeof DeviceMotionEvent !== "undefined");
  }, []);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const magnitude = Math.sqrt(
      (acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2,
    );

    const now = Date.now();
    if (magnitude > STEP_THRESHOLD && now - lastStepTimeRef.current > STEP_DEBOUNCE_MS) {
      lastStepTimeRef.current = now;
      stepsRef.current += 1;
      setSteps((s) => s + 1);
      setDistanceM((d) => d + STRIDE_LENGTH_M);

      // Periodic sync to server
      if (now - lastSyncRef.current >= SYNC_INTERVAL_MS) {
        lastSyncRef.current = now;
        const currentSteps = stepsRef.current;
        syncSteps(currentSteps, currentSteps * STRIDE_LENGTH_M);
        if (sessionId) {
          footsteps.updateSession(sessionId, currentSteps, currentSteps * STRIDE_LENGTH_M).catch(() => {});
        }
      }
    }
  }, [sessionId]);

  const start = useCallback(async (eventId?: string) => {
    if (!isSupported) return;

    // iOS 13+ requires permission request
    if (typeof (DeviceMotionEvent as any).requestPermission === "function") {
      try {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        if (permission !== "granted") return;
      } catch {
        return;
      }
    }

    // Start backend session
    try {
      const { sessionId: sid } = await footsteps.startSession(eventId);
      setSessionId(sid);
    } catch {
      // Continue without backend session if not logged in
    }

    window.addEventListener("devicemotion", handleMotion);
    setIsActive(true);
  }, [isSupported, handleMotion]);

  const stop = useCallback(async () => {
    window.removeEventListener("devicemotion", handleMotion);

    if (sessionId && stepsRef.current > 0) {
      const dist = stepsRef.current * STRIDE_LENGTH_M;
      footsteps.endSession(sessionId, stepsRef.current, dist).catch(() => {});
      syncSteps(stepsRef.current, dist);
    }

    setIsActive(false);
    setSessionId(null);
  }, [handleMotion, sessionId]);

  const reset = useCallback(() => {
    stepsRef.current = 0;
    setSteps(0);
    setDistanceM(0);
    lastSyncRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      window.removeEventListener("devicemotion", handleMotion);
    };
  }, [handleMotion]);

  return { steps, distanceM, isActive, isSupported, sessionId, start, stop, reset };
}
