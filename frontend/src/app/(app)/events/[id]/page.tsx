"use client";

import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Clock, MapPin, Users, Tag, NavigationArrow } from "@phosphor-icons/react";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_EVENTS } from "@/lib/demo-data/events";
import { formatTime, formatCountExact, crowdLevelLabel } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import Link from "next/link";

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const event = DEMO_EVENTS.find((e) => e.id === id) ?? DEMO_EVENTS[0];
  const { isGlow } = useTheme();

  const pct = Math.round((event.currentAttendees / event.capacity) * 100);

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader title="Event Details" showBack />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="px-5 py-4 space-y-5"
      >
        {/* Hero */}
        <div
          className="rounded-3xl p-5 border"
          style={{
            background: isGlow
              ? "linear-gradient(135deg, rgba(168,85,247,0.15), rgba(0,212,255,0.08))"
              : "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(59,130,246,0.05))",
            borderColor: isGlow ? "rgba(168,85,247,0.2)" : "rgba(37,99,235,0.15)",
          }}
        >
          <div className="flex gap-2 mb-3">
            <span
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize"
              style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
            >
              {event.category}
            </span>
            <Badge variant="crowd" crowdLevel={event.crowdLevel}>{crowdLevelLabel(event.crowdLevel)}</Badge>
          </div>
          <h1 className="text-xl font-bold leading-tight" style={{ color: "var(--text-primary)" }}>
            {event.title}
          </h1>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: <Clock size={16} weight="fill" />, label: "Time", value: `${formatTime(event.startTime)} – ${formatTime(event.endTime)}` },
            { icon: <MapPin size={16} weight="fill" />, label: "Venue", value: `${event.venueName}, ${event.hall}` },
            { icon: <Users size={16} weight="fill" />, label: "Attending", value: `${formatCountExact(event.currentAttendees)} / ${formatCountExact(event.capacity)}` },
          ].map(({ icon, label, value }) => (
            <div key={label} className="rounded-2xl p-4 border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 mb-1.5" style={{ color: "var(--accent)" }}>{icon}<span className="text-[10px] font-semibold" style={{ color: "var(--text-muted)" }}>{label}</span></div>
              <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{value}</p>
            </div>
          ))}
          <div className="rounded-2xl p-4 border" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
            <p className="text-[10px] font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>Capacity</p>
            <p className="text-xs font-bold mb-2" style={{ color: "var(--text-primary)" }}>{pct}% Full</p>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--border)" }}>
              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }} />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>About</h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{event.description}</p>
        </div>

        {/* Speakers */}
        {event.speakers && event.speakers.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Speakers</h3>
            <div className="flex flex-wrap gap-2">
              {event.speakers.map((s) => (
                <span key={s} className="text-xs font-medium px-3 py-1.5 rounded-xl" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {event.tags.map((tag) => (
            <div key={tag} className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg" style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>
              <Tag size={11} />{tag}
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link href="/map">
          <Button variant={isGlow ? "glow" : "primary"} size="lg" className="w-full">
            <NavigationArrow size={18} weight="fill" />
            Navigate Here
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
