"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Plus,
  QrCode,
  MapPin,
  CaretRight,
  ShareNetwork,
  Clock,
} from "@phosphor-icons/react";
import { QRCodeSVG } from "qrcode.react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_FRIENDS, LIVE_FRIENDS } from "@/lib/demo-data/friends";
import { formatDistance, formatCountExact } from "@/lib/utils";
import type { Friend } from "@/types";

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.23, 1, 0.32, 1] } },
};

const stagger = { animate: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } };

export default function FriendsPage() {
  const [activeTab, setActiveTab] = useState<"My Code" | "Add Friend">("My Code");
  const { isGlow } = useTheme();

  const myQRValue = `https://eventnav.app/connect?token=demo-usr-1&expires=${Date.now() + 7200000}`;
  const expiresInMinutes = 120;

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader
        title="Friends"
        rightSlot={
          <Link href="/friends/qr">
            <button
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-transform active:scale-95"
              style={{ backgroundColor: "var(--accent-light)", borderColor: "var(--accent)", color: "var(--accent)" }}
            >
              <Plus size={14} weight="bold" />
              Add Friend
            </button>
          </Link>
        }
      />

      {/* Tab selector */}
      <div className="flex px-5 py-3 gap-2 border-b" style={{ borderColor: "var(--border)" }}>
        {(["My Code", "Add Friend"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-150"
            style={{
              backgroundColor: activeTab === tab ? "var(--accent)" : "transparent",
              color: activeTab === tab ? "var(--accent-foreground)" : "var(--text-muted)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <motion.div variants={stagger} initial="initial" animate="animate" className="px-5 py-4 space-y-5">
        {activeTab === "My Code" ? (
          <>
            {/* QR Code card */}
            <motion.div variants={fadeUp}>
              <div
                className="rounded-2xl p-5 border text-center"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
              >
                <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>My QR Code</h3>
                <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>Share this code to add friends</p>

                <div className="flex justify-center mb-4">
                  <div
                    className="p-4 rounded-2xl"
                    style={{ backgroundColor: isGlow ? "#0E1320" : "#ffffff" }}
                  >
                    <QRCodeSVG
                      value={myQRValue}
                      size={160}
                      bgColor={isGlow ? "#0E1320" : "#ffffff"}
                      fgColor={isGlow ? "#00D4FF" : "#0D1B2A"}
                      level="M"
                    />
                  </div>
                </div>

                {/* Expiry timer */}
                <div
                  className="flex items-center justify-center gap-2 mb-4 py-2 px-4 rounded-xl mx-auto w-fit"
                  style={{ backgroundColor: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)" }}
                >
                  <Clock size={13} style={{ color: "#F59E0B" }} />
                  <span className="text-xs font-semibold" style={{ color: "#F59E0B" }}>
                    Expires in {Math.floor(expiresInMinutes / 60)}h {expiresInMinutes % 60}m
                  </span>
                </div>

                <Button variant={isGlow ? "glow" : "primary"} size="md" className="w-full">
                  <ShareNetwork size={16} weight="fill" />
                  Share My Code
                </Button>
              </div>
            </motion.div>

            {/* Live Friends */}
            {LIVE_FRIENDS.length > 0 && (
              <motion.div variants={fadeUp}>
                <SectionHeader title="Live Friends" badge={<Badge variant="live">Live</Badge>} />
                <div className="space-y-2">
                  {LIVE_FRIENDS.map((friend) => (
                    <FriendCard key={friend.id} friend={friend} />
                  ))}
                </div>
              </motion.div>
            )}

            {/* Friends on Map */}
            <motion.div variants={fadeUp}>
              <div className="flex items-center justify-between mb-3">
                <SectionHeader title="Friends on Map" />
                <Link href="/friends/radar" className="text-xs font-medium flex items-center gap-0.5" style={{ color: "var(--accent)" }}>
                  See All <CaretRight size={12} />
                </Link>
              </div>
              <div
                className="rounded-2xl p-4 border"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
              >
                <div className="flex items-center gap-2">
                  {LIVE_FRIENDS.slice(0, 3).map((f) => (
                    <div key={f.id} className="relative">
                      <Avatar src={f.avatar} name={f.name} size={40} />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 bg-[#10B981]" style={{ borderColor: "var(--bg-surface)" }} />
                    </div>
                  ))}
                  {LIVE_FRIENDS.length > 3 && (
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
                    >
                      +{LIVE_FRIENDS.length - 3}
                    </div>
                  )}
                  <div className="ml-auto">
                    <Link href="/friends/radar">
                      <Button variant="secondary" size="sm" className="rounded-xl text-xs">
                        <MapPin size={12} weight="fill" />
                        View on Map
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* All friends */}
            <motion.div variants={fadeUp}>
              <SectionHeader title={`All Friends (${DEMO_FRIENDS.length})`} />
              <div className="space-y-2">
                {DEMO_FRIENDS.map((friend) => (
                  <FriendCard key={friend.id} friend={friend} />
                ))}
              </div>
            </motion.div>
          </>
        ) : (
          <motion.div variants={fadeUp}>
            <AddFriendPanel isGlow={isGlow} />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function SectionHeader({ title, badge }: { title: string; badge?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{title}</span>
      {badge}
    </div>
  );
}

function FriendCard({ friend }: { friend: Friend }) {
  const statusColors = { sharing: "#10B981", online: "#3B82F6", offline: "#64748B" };
  const statusLabels = { sharing: "Live", online: "Online", offline: "Offline" };

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl border"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
    >
      <div className="relative">
        <Avatar src={friend.avatar} name={friend.name} size={42} />
        <div
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center"
          style={{
            backgroundColor: statusColors[friend.status],
            borderColor: "var(--bg-surface)",
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{friend.name}</p>
        {friend.location ? (
          <div className="flex items-center gap-1 mt-0.5">
            <MapPin size={10} style={{ color: "var(--text-muted)" }} />
            <span className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {friend.location.hall} · {formatDistance(friend.location.distance)}
            </span>
          </div>
        ) : (
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {statusLabels[friend.status]}
          </p>
        )}
      </div>
      {friend.status === "sharing" && (
        <Badge variant="live">Live</Badge>
      )}
      <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
    </div>
  );
}

function AddFriendPanel({ isGlow }: { isGlow: boolean }) {
  return (
    <div className="space-y-4">
      <div
        className="rounded-2xl p-5 border text-center"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
          style={{ backgroundColor: "var(--accent-light)" }}
        >
          <QrCode size={32} weight="fill" style={{ color: "var(--accent)" }} />
        </div>
        <h3 className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Scan QR Code</h3>
        <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>Scan a friend's QR code to connect instantly</p>
        <Link href="/friends/qr">
          <Button variant={isGlow ? "glow" : "primary"} size="md" className="w-full">
            Open Scanner
          </Button>
        </Link>
      </div>

      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>or</span>
        <div className="flex-1 h-px" style={{ backgroundColor: "var(--border)" }} />
      </div>

      <div className="flex gap-3">
        <input
          placeholder="Enter invite code"
          className="flex-1 px-4 py-3 rounded-xl border text-sm outline-none"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" }}
        />
        <Button variant={isGlow ? "glow" : "primary"} size="md" className="rounded-xl px-5">
          Join
        </Button>
      </div>
    </div>
  );
}
