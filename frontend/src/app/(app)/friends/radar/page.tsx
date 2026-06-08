"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, CaretRight } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Avatar } from "@/components/ui/avatar";
import { DEMO_FRIENDS } from "@/lib/demo-data/friends";
import { formatDistance } from "@/lib/utils";

const RANGES = [50, 100, 200] as const;
type Range = (typeof RANGES)[number];

export default function RadarPage() {
  const { isGlow } = useTheme();
  const [range, setRange] = useState<Range>(100);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const nearbyFriends = DEMO_FRIENDS.filter((f) => f.location && f.location.distance <= range);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size / 2 - 12;
    let angle = 0;
    let rafId: number;

    const accentColor = isGlow ? "#00D4FF" : "#3B82F6";
    const bgColor = isGlow ? "#080B14" : "#0D1B2A";
    const gridColor = isGlow ? "rgba(0,212,255,0.1)" : "rgba(59,130,246,0.08)";
    const sweepColor = isGlow ? "rgba(0,212,255,0.25)" : "rgba(59,130,246,0.2)";
    const blipColor = isGlow ? "#00D4FF" : "#3B82F6";

    const friendPositions = nearbyFriends.map((f, i) => ({
      angle: (i * 75 + 30) % 360,
      r: f.location ? (f.location.distance / range) * maxR * 0.9 : maxR * 0.5,
      name: f.name,
    }));

    function draw() {
      ctx!.clearRect(0, 0, size, size);

      // Background
      ctx!.fillStyle = bgColor;
      ctx!.beginPath();
      ctx!.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx!.fill();

      // Grid circles
      [0.25, 0.5, 0.75, 1].forEach((fraction) => {
        ctx!.beginPath();
        ctx!.arc(cx, cy, maxR * fraction, 0, Math.PI * 2);
        ctx!.strokeStyle = gridColor;
        ctx!.lineWidth = 1;
        ctx!.stroke();
      });

      // Cross lines
      ctx!.strokeStyle = gridColor;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(cx - maxR, cy);
      ctx!.lineTo(cx + maxR, cy);
      ctx!.stroke();
      ctx!.beginPath();
      ctx!.moveTo(cx, cy - maxR);
      ctx!.lineTo(cx, cy + maxR);
      ctx!.stroke();

      // Sweep gradient
      const sweepAngleRad = (angle * Math.PI) / 180;
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.rotate(sweepAngleRad);
      const sweep = ctx!.createLinearGradient(0, 0, maxR, 0);
      sweep.addColorStop(0, sweepColor);
      sweep.addColorStop(1, "transparent");
      ctx!.fillStyle = sweep;
      ctx!.beginPath();
      ctx!.moveTo(0, 0);
      ctx!.arc(0, 0, maxR, -Math.PI / 6, 0);
      ctx!.closePath();
      ctx!.fill();
      ctx!.restore();

      // Sweep line
      ctx!.beginPath();
      ctx!.moveTo(cx, cy);
      ctx!.lineTo(
        cx + maxR * Math.cos(sweepAngleRad),
        cy + maxR * Math.sin(sweepAngleRad)
      );
      ctx!.strokeStyle = accentColor;
      ctx!.lineWidth = 1.5;
      ctx!.stroke();

      // Friend blips
      friendPositions.forEach((fp) => {
        const blipAngle = ((fp.angle + angle * 0.3) * Math.PI) / 180;
        const bx = cx + fp.r * Math.cos(blipAngle);
        const by = cy + fp.r * Math.sin(blipAngle);

        // Glow
        const grad = ctx!.createRadialGradient(bx, by, 0, bx, by, 8);
        grad.addColorStop(0, `${blipColor}CC`);
        grad.addColorStop(1, "transparent");
        ctx!.beginPath();
        ctx!.arc(bx, by, 8, 0, Math.PI * 2);
        ctx!.fillStyle = grad;
        ctx!.fill();

        // Dot
        ctx!.beginPath();
        ctx!.arc(bx, by, 3.5, 0, Math.PI * 2);
        ctx!.fillStyle = blipColor;
        ctx!.fill();
      });

      // Center dot (you)
      ctx!.beginPath();
      ctx!.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx!.fillStyle = accentColor;
      ctx!.fill();
      ctx!.beginPath();
      ctx!.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx!.fillStyle = `${accentColor}33`;
      ctx!.fill();

      // Border
      ctx!.beginPath();
      ctx!.arc(cx, cy, maxR, 0, Math.PI * 2);
      ctx!.strokeStyle = isGlow ? "rgba(0,212,255,0.15)" : "rgba(59,130,246,0.1)";
      ctx!.lineWidth = 1;
      ctx!.stroke();

      angle = (angle + 1.2) % 360;
      rafId = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [isGlow, range, nearbyFriends.length]);

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader title="Friend Radar" showBack />

      <div className="px-5 py-4 space-y-5">
        {/* Canvas radar */}
        <div className="flex justify-center">
          <div className="relative">
            <canvas ref={canvasRef} width={260} height={260} className="rounded-full" />
            <div className="absolute inset-0 rounded-full pointer-events-none" style={{ boxShadow: isGlow ? "0 0 40px rgba(0,212,255,0.12)" : "none" }} />
          </div>
        </div>

        {/* Range selector */}
        <div className="flex justify-center">
          <div
            className="flex gap-1 p-1 rounded-xl"
            style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}
          >
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150"
                style={{
                  backgroundColor: range === r ? "var(--accent)" : "transparent",
                  color: range === r ? "var(--accent-foreground)" : "var(--text-muted)",
                }}
              >
                {r}m
              </button>
            ))}
          </div>
        </div>

        {/* Friend list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Within {range}m ({nearbyFriends.length})
            </h3>
          </div>
          <div className="space-y-2">
            {nearbyFriends.length === 0 ? (
              <div className="text-center py-8" style={{ color: "var(--text-muted)" }}>
                <p className="text-sm">No friends within {range}m</p>
                <p className="text-xs mt-1">Try increasing the range</p>
              </div>
            ) : (
              nearbyFriends.map((friend) => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                  className="flex items-center gap-3 p-3 rounded-xl border"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
                >
                  <Avatar src={friend.avatar} name={friend.name} size={40} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{friend.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPin size={10} style={{ color: "var(--text-muted)" }} />
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {friend.location?.hall} · {formatDistance(friend.location!.distance)}
                      </span>
                    </div>
                  </div>
                  <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
