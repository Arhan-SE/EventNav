"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, Plus } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Badge } from "@/components/ui/badge";
import { DEMO_EVENTS } from "@/lib/demo-data/events";
import { formatTime, formatDateShort } from "@/lib/utils";

const DAYS = [new Date(), new Date(Date.now() + 86400000), new Date(Date.now() + 172800000)];

export default function TimelinePage() {
  const [selectedDay, setSelectedDay] = useState(0);
  const { isGlow } = useTheme();
  const now = new Date();

  const dayEvents = DEMO_EVENTS.filter((e) => {
    const eventDay = e.startTime.toDateString();
    return eventDay === DAYS[selectedDay].toDateString();
  }).sort((a, b) => a.startTime.getTime() - b.startTime.getTime());

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader
        title="Timeline"
        rightSlot={
          <button
            className="w-9 h-9 rounded-xl flex items-center justify-center border"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
          >
            <Plus size={18} style={{ color: "var(--text-secondary)" }} />
          </button>
        }
      />

      {/* Day selector */}
      <div className="flex gap-2 px-5 py-3 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        {DAYS.map((day, i) => (
          <button
            key={i}
            onClick={() => setSelectedDay(i)}
            className="flex-shrink-0 flex flex-col items-center px-5 py-2 rounded-2xl border transition-all duration-150"
            style={{
              backgroundColor: selectedDay === i ? "var(--accent)" : "var(--bg-surface)",
              borderColor: selectedDay === i ? "var(--accent)" : "var(--border)",
            }}
          >
            <span
              className="text-[10px] font-medium"
              style={{ color: selectedDay === i ? "rgba(255,255,255,0.7)" : "var(--text-muted)" }}
            >
              {i === 0 ? "Today" : i === 1 ? "Tomorrow" : day.toLocaleDateString([], { weekday: "short" })}
            </span>
            <span
              className="text-lg font-bold"
              style={{ color: selectedDay === i ? "white" : "var(--text-primary)" }}
            >
              {day.getDate()}
            </span>
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="flex-1 px-5 py-4">
        {dayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Clock size={40} style={{ color: "var(--text-muted)" }} className="mb-3 opacity-40" />
            <p className="font-semibold" style={{ color: "var(--text-secondary)" }}>No events this day</p>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Check another day</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div
              className="absolute left-6 top-0 bottom-0 w-px"
              style={{ backgroundColor: "var(--border)" }}
            />

            <div className="space-y-4">
              {dayEvents.map((event, i) => {
                const isPast = event.endTime < now;
                const isLive = event.startTime <= now && event.endTime >= now;

                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
                    className="flex gap-4"
                    style={{ opacity: isPast ? 0.5 : 1 }}
                  >
                    {/* Timeline dot */}
                    <div className="relative flex-shrink-0 z-10 mt-3">
                      <div
                        className="w-3 h-3 rounded-full border-2"
                        style={{
                          backgroundColor: isLive ? "var(--accent)" : isPast ? "var(--text-muted)" : "var(--bg-surface)",
                          borderColor: isLive ? "var(--accent)" : "var(--border-strong)",
                        }}
                      />
                      {isLive && (
                        <div
                          className="absolute inset-0 rounded-full animate-live-pulse"
                          style={{ backgroundColor: "var(--accent)", opacity: 0.3 }}
                        />
                      )}
                    </div>

                    {/* Event card */}
                    <div
                      className="flex-1 p-4 rounded-2xl border"
                      style={{
                        backgroundColor: isLive
                          ? isGlow
                            ? "rgba(0,212,255,0.06)"
                            : "rgba(37,99,235,0.06)"
                          : "var(--bg-surface)",
                        borderColor: isLive ? "var(--accent)" : "var(--border)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-sm font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
                          {event.title}
                        </h3>
                        {isLive && <Badge variant="live">Live</Badge>}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <Clock size={11} style={{ color: "var(--text-muted)" }} />
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {formatTime(event.startTime)}–{formatTime(event.endTime)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={11} style={{ color: "var(--text-muted)" }} />
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{event.venueName}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
