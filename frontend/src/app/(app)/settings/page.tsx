"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Sun, Moon, Star, Bell, Lock, Trash, SignOut, CaretRight, Check,
} from "@phosphor-icons/react";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

const THEMES: { id: Theme; label: string; desc: string; preview: string }[] = [
  {
    id: "light",
    label: "Light",
    desc: "Clean & professional",
    preview: "#F8FAFC",
  },
  {
    id: "dark",
    label: "Dark",
    desc: "Glassmorphism dark",
    preview: "#0D1B2A",
  },
  {
    id: "glow",
    label: "Glow-Up",
    desc: "Festival neon mode",
    preview: "#080B14",
  },
];

const stagger = { animate: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } };
const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] } } };

export default function SettingsPage() {
  const { theme, setTheme, isGlow } = useTheme();
  const { logout } = useAuthStore();
  const router = useRouter();

  const [notifs, setNotifs] = useState({ crowd: true, friends: true, events: false });
  const [shareExpiry, setShareExpiry] = useState("2h");
  const [defaultLayer, setDefaultLayer] = useState("heatmap");

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader title="Settings" />

      <motion.div variants={stagger} initial="initial" animate="animate" className="px-5 py-4 space-y-6">
        {/* Theme selector */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Appearance" />
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map(({ id, label, desc, preview }) => (
              <button
                key={id}
                onClick={() => setTheme(id)}
                className="relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-200"
                style={{
                  borderColor: theme === id ? "var(--accent)" : "var(--border)",
                  boxShadow: theme === id ? "0 0 0 2px var(--accent-light)" : "none",
                }}
              >
                {/* Preview */}
                <div
                  className="w-full h-16 flex items-center justify-center"
                  style={{
                    background:
                      id === "glow"
                        ? "linear-gradient(135deg, #080B14, #1A0E2E)"
                        : id === "dark"
                        ? "linear-gradient(135deg, #0D1B2A, #0F2236)"
                        : "linear-gradient(135deg, #F8FAFC, #EFF6FF)",
                  }}
                >
                  {id === "glow" ? (
                    <Star size={20} weight="fill" style={{ color: "#00D4FF" }} />
                  ) : id === "dark" ? (
                    <Moon size={20} weight="fill" style={{ color: "#3B82F6" }} />
                  ) : (
                    <Sun size={20} weight="fill" style={{ color: "#2563EB" }} />
                  )}
                </div>

                {/* Label */}
                <div className="px-2 py-2" style={{ backgroundColor: "var(--bg-surface)" }}>
                  <p className="text-[11px] font-bold" style={{ color: "var(--text-primary)" }}>{label}</p>
                  <p className="text-[9px]" style={{ color: "var(--text-muted)" }}>{desc}</p>
                </div>

                {/* Check */}
                {theme === id && (
                  <div
                    className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    <Check size={11} weight="bold" className="text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Notifications" />
          <SettingsCard>
            <ToggleRow
              icon={<Bell size={16} weight="fill" style={{ color: "#F59E0B" }} />}
              label="Crowd Alerts"
              desc="When areas get too crowded"
              value={notifs.crowd}
              onChange={(v) => setNotifs((n) => ({ ...n, crowd: v }))}
            />
            <Divider />
            <ToggleRow
              icon={<Bell size={16} weight="fill" style={{ color: "#3B82F6" }} />}
              label="Friend Updates"
              desc="When friends go live nearby"
              value={notifs.friends}
              onChange={(v) => setNotifs((n) => ({ ...n, friends: v }))}
            />
            <Divider />
            <ToggleRow
              icon={<Bell size={16} weight="fill" style={{ color: "#10B981" }} />}
              label="Event Reminders"
              desc="15 minutes before events"
              value={notifs.events}
              onChange={(v) => setNotifs((n) => ({ ...n, events: v }))}
            />
          </SettingsCard>
        </motion.div>

        {/* Privacy */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Privacy & Location" />
          <SettingsCard>
            <div className="py-1">
              <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Location Share Duration</p>
              <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Auto-expires after selected time</p>
              <div className="flex gap-2">
                {["30m", "1h", "2h", "4h"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setShareExpiry(t)}
                    className="flex-1 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150"
                    style={{
                      backgroundColor: shareExpiry === t ? "var(--accent)" : "transparent",
                      color: shareExpiry === t ? "var(--accent-foreground)" : "var(--text-muted)",
                      borderColor: shareExpiry === t ? "var(--accent)" : "var(--border)",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </SettingsCard>
        </motion.div>

        {/* Map */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Map Preferences" />
          <SettingsCard>
            <div className="py-1">
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Default Layer</p>
              <div className="flex gap-2">
                {[
                  { id: "default", label: "Standard" },
                  { id: "heatmap", label: "Heatmap" },
                ].map(({ id, label }) => (
                  <button
                    key={id}
                    onClick={() => setDefaultLayer(id)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold border transition-all duration-150"
                    style={{
                      backgroundColor: defaultLayer === id ? "var(--accent)" : "transparent",
                      color: defaultLayer === id ? "var(--accent-foreground)" : "var(--text-muted)",
                      borderColor: defaultLayer === id ? "var(--accent)" : "var(--border)",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </SettingsCard>
        </motion.div>

        {/* Account */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Account" />
          <SettingsCard>
            <ActionRow icon={<Lock size={16} style={{ color: "var(--text-muted)" }} />} label="Change Password" />
            <Divider />
            <ActionRow icon={<SignOut size={16} style={{ color: "#F59E0B" }} />} label="Sign Out" labelColor="#F59E0B" onPress={handleLogout} />
          </SettingsCard>
        </motion.div>

        {/* Danger zone */}
        <motion.div variants={fadeUp}>
          <SectionLabel label="Danger Zone" />
          <SettingsCard>
            <ActionRow icon={<Trash size={16} style={{ color: "#EF4444" }} />} label="Delete Account" labelColor="#EF4444" />
          </SettingsCard>
        </motion.div>

        <motion.div variants={fadeUp}>
          <p className="text-center text-[11px]" style={{ color: "var(--text-muted)" }}>
            EventNav v1.0.0 · Navigate Every Moment
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
      {label}
    </p>
  );
}

function SettingsCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border overflow-hidden px-4 py-3" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px my-2" style={{ backgroundColor: "var(--border)" }} />;
}

function ToggleRow({ icon, label, desc, value, onChange }: {
  icon: React.ReactNode; label: string; desc: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--bg-base)" }}>{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{label}</p>
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{desc}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        className="relative w-11 h-6 rounded-full transition-colors duration-200 flex-shrink-0"
        style={{ backgroundColor: value ? "var(--accent)" : "var(--border-strong)" }}
      >
        <div
          className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200"
          style={{ transform: value ? "translateX(22px)" : "translateX(2px)" }}
        />
      </button>
    </div>
  );
}

function ActionRow({ icon, label, labelColor, onPress }: {
  icon: React.ReactNode; label: string; labelColor?: string; onPress?: () => void;
}) {
  return (
    <button onClick={onPress} className="flex items-center gap-3 py-2 w-full transition-opacity active:opacity-70">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "var(--bg-base)" }}>{icon}</div>
      <span className="flex-1 text-sm font-semibold text-left" style={{ color: labelColor ?? "var(--text-primary)" }}>{label}</span>
      <CaretRight size={14} style={{ color: "var(--text-muted)" }} />
    </button>
  );
}
