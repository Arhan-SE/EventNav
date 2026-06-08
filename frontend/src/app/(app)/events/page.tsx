"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Clock, MapPin, Users, NavigationArrow, CaretRight } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_EVENTS, EVENT_CATEGORIES } from "@/lib/demo-data/events";
import { formatTime, crowdLevelLabel, formatCountExact } from "@/lib/utils";
import type { Event, EventCategory } from "@/types";

const stagger = { animate: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } };
const fadeUp = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] } } };

export default function EventsPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const { isGlow } = useTheme();

  const featured = DEMO_EVENTS.filter((e) => e.isFeatured);
  const filtered =
    activeCategory === "All"
      ? DEMO_EVENTS
      : DEMO_EVENTS.filter((e) => e.category.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader title="Events" />

      <motion.div variants={stagger} initial="initial" animate="animate">
        {/* Featured hero */}
        {featured[0] && (
          <motion.div variants={fadeUp} className="px-5 pt-4 pb-2">
            <FeaturedCard event={featured[0]} isGlow={isGlow} />
          </motion.div>
        )}

        {/* Category filter */}
        <motion.div variants={fadeUp} className="flex gap-2 px-5 py-3 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150"
              style={{
                backgroundColor: activeCategory === cat ? "var(--accent)" : "var(--bg-surface)",
                color: activeCategory === cat ? "var(--accent-foreground)" : "var(--text-muted)",
                border: `1px solid ${activeCategory === cat ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Event list */}
        <div className="px-5 pb-4 space-y-3">
          {filtered.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04, ease: [0.23, 1, 0.32, 1] }}
            >
              <EventListItem event={event} isGlow={isGlow} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function FeaturedCard({ event, isGlow }: { event: Event; isGlow: boolean }) {
  const now = new Date();
  const isLive = event.startTime <= now && event.endTime >= now;
  const diffMs = event.startTime.getTime() - now.getTime();
  const hoursUntil = Math.floor(diffMs / 3600000);
  const minsUntil = Math.floor((diffMs % 3600000) / 60000);

  return (
    <Link href={`/events/${event.id}`}>
      <div
        className="relative rounded-3xl overflow-hidden p-5 border"
        style={{
          background: isGlow
            ? "linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(0,212,255,0.1) 100%)"
            : "linear-gradient(135deg, rgba(37,99,235,0.15) 0%, rgba(59,130,246,0.08) 100%)",
          borderColor: isGlow ? "rgba(168,85,247,0.2)" : "rgba(37,99,235,0.2)",
          minHeight: 160,
        }}
      >
        <div className="absolute top-4 right-4">
          {isLive ? (
            <Badge variant="live">Live Now</Badge>
          ) : (
            <span
              className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
            >
              {hoursUntil > 0 ? `In ${hoursUntil}h ${minsUntil}m` : `In ${minsUntil}m`}
            </span>
          )}
        </div>

        <p className="text-xs font-semibold mb-2" style={{ color: "var(--accent)" }}>FEATURED</p>
        <h2 className="text-xl font-bold leading-tight mb-3" style={{ color: "var(--text-primary)" }}>
          {event.title}
        </h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Clock size={13} style={{ color: "var(--text-muted)" }} />
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {formatTime(event.startTime)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin size={13} style={{ color: "var(--text-muted)" }} />
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{event.venueName}</span>
          </div>
          <Badge variant="crowd" crowdLevel={event.crowdLevel}>{crowdLevelLabel(event.crowdLevel)}</Badge>
        </div>
      </div>
    </Link>
  );
}

function EventListItem({ event, isGlow }: { event: Event; isGlow: boolean }) {
  const now = new Date();
  const isPast = event.endTime < now;
  const isLive = event.startTime <= now && event.endTime >= now;

  return (
    <Link href={`/events/${event.id}`}>
      <div
        className="flex gap-3 p-4 rounded-2xl border transition-transform active:scale-[0.98]"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border)",
          opacity: isPast ? 0.6 : 1,
        }}
      >
        {/* Time strip */}
        <div className="flex flex-col items-center w-12 flex-shrink-0">
          <span className="text-[11px] font-bold" style={{ color: "var(--accent)" }}>
            {formatTime(event.startTime)}
          </span>
          <div className="flex-1 w-px my-1" style={{ backgroundColor: "var(--border)" }} />
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            {formatTime(event.endTime)}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 mb-1">
            <h3 className="flex-1 text-sm font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
              {event.title}
            </h3>
            {isLive && <Badge variant="live">Live</Badge>}
          </div>

          <div className="flex items-center gap-3 mt-1.5 flex-wrap gap-y-1">
            <div className="flex items-center gap-1">
              <MapPin size={11} style={{ color: "var(--text-muted)" }} />
              <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{event.venueName}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users size={11} style={{ color: "var(--text-muted)" }} />
              <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {formatCountExact(event.currentAttendees)}
              </span>
            </div>
            <Badge variant="crowd" crowdLevel={event.crowdLevel}>{crowdLevelLabel(event.crowdLevel)}</Badge>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
          {!isPast && (
            <Link href={`/map`} onClick={(e) => e.stopPropagation()}>
              <button
                className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg"
                style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
              >
                <NavigationArrow size={10} weight="fill" />
                Go
              </button>
            </Link>
          )}
        </div>
      </div>
    </Link>
  );
}
