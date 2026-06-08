"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Camera, ShareNetwork, CheckCircle, X } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/useTheme";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";

const QR_VALUE = `https://eventnav.app/connect?token=demo-${Math.random().toString(36).slice(2)}&expires=${Date.now() + 7200000}`;

export default function QRConnectPage() {
  const [activeTab, setActiveTab] = useState<"show" | "scan">("show");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "success">("idle");
  const [showSuccess, setShowSuccess] = useState(false);
  const { isGlow } = useTheme();

  const handleMockScan = () => {
    setScanState("scanning");
    setTimeout(() => {
      setScanState("success");
      setShowSuccess(true);
    }, 2000);
  };

  return (
    <div className="flex flex-col min-h-full">
      <ScreenHeader title="Connect" showBack />

      {/* Tabs */}
      <div
        className="flex gap-1 mx-5 my-3 p-1 rounded-2xl"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        {(["show", "scan"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
            style={{
              backgroundColor: activeTab === tab ? "var(--accent)" : "transparent",
              color: activeTab === tab ? "var(--accent-foreground)" : "var(--text-muted)",
            }}
          >
            {tab === "show" ? "My Code" : "Scan Code"}
          </button>
        ))}
      </div>

      <div className="flex-1 px-5 pb-6">
        <AnimatePresence mode="wait">
          {activeTab === "show" ? (
            <motion.div
              key="show"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center gap-5 pt-4"
            >
              <div className="text-center">
                <h2 className="font-semibold" style={{ color: "var(--text-primary)" }}>Your QR Code</h2>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  Let friends scan this to connect with you
                </p>
              </div>

              <div
                className="p-6 rounded-3xl border"
                style={{
                  backgroundColor: isGlow ? "#0E1320" : "#ffffff",
                  borderColor: isGlow ? "rgba(0,212,255,0.15)" : "rgba(0,0,0,0.06)",
                  boxShadow: isGlow ? "0 0 40px rgba(0,212,255,0.08)" : "0 8px 32px rgba(0,0,0,0.1)",
                }}
              >
                <QRCodeSVG
                  value={QR_VALUE}
                  size={200}
                  bgColor={isGlow ? "#0E1320" : "#ffffff"}
                  fgColor={isGlow ? "#00D4FF" : "#0D1B2A"}
                  level="M"
                  includeMargin={false}
                />
              </div>

              <div className="flex gap-3 w-full">
                <Button variant="secondary" size="md" className="flex-1 rounded-2xl">
                  Copy Link
                </Button>
                <Button variant={isGlow ? "glow" : "primary"} size="md" className="flex-1 rounded-2xl">
                  <ShareNetwork size={16} weight="fill" />
                  Share
                </Button>
              </div>

              <p className="text-[11px] text-center" style={{ color: "var(--text-muted)" }}>
                Code expires in 2 hours · Revoke anytime in Settings
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="scan"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center gap-5 pt-4"
            >
              <div className="text-center">
                <h2 className="font-semibold" style={{ color: "var(--text-primary)" }}>Scan QR Code</h2>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Point your camera at a friend's QR code</p>
              </div>

              {/* Camera view mock */}
              <div
                className="relative w-full aspect-square rounded-3xl overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: "#000000", maxWidth: 280 }}
              >
                {/* Scanning animation */}
                <div className="absolute inset-6 border-2 rounded-2xl" style={{ borderColor: isGlow ? "#00D4FF" : "#3B82F6" }}>
                  {/* Corner marks */}
                  {["top-0 left-0 border-t-4 border-l-4 rounded-tl-xl", "top-0 right-0 border-t-4 border-r-4 rounded-tr-xl",
                    "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl"].map((cls, i) => (
                    <div key={i} className={`absolute w-6 h-6 ${cls}`} style={{ borderColor: isGlow ? "#00D4FF" : "#3B82F6" }} />
                  ))}
                </div>

                {/* Scan line */}
                {scanState === "scanning" && (
                  <motion.div
                    className="absolute left-6 right-6 h-0.5 rounded-full"
                    style={{ backgroundColor: isGlow ? "#00D4FF" : "#3B82F6" }}
                    animate={{ top: ["25%", "75%", "25%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                <Camera size={40} className="text-white opacity-40" />
              </div>

              <Button
                variant={isGlow ? "glow" : "primary"}
                size="lg"
                className="w-full max-w-xs"
                onClick={handleMockScan}
                disabled={scanState === "scanning"}
              >
                {scanState === "scanning" ? "Scanning..." : "Start Scanning"}
              </Button>

              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Demo: tap Start Scanning to simulate a connection
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Success sheet */}
      <AnimatePresence>
        {showSuccess && (
          <ConnectionSuccessSheet
            onClose={() => { setShowSuccess(false); setScanState("idle"); }}
            isGlow={isGlow}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ConnectionSuccessSheet({ onClose, isGlow }: { onClose: () => void; isGlow: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[390px] mx-auto rounded-t-3xl px-6 pt-6 pb-10"
        style={{ backgroundColor: "var(--bg-elevated)", borderTop: "1px solid var(--border)" }}
      >
        <div className="w-12 h-1 rounded-full mx-auto mb-6" style={{ backgroundColor: "var(--border-strong)" }} />

        <div className="flex flex-col items-center text-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(16,185,129,0.12)" }}
          >
            <CheckCircle size={36} weight="fill" style={{ color: "#10B981" }} />
          </div>

          <div>
            <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Connected!</h3>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
              You're now connected with
            </p>
          </div>

          <div className="flex items-center gap-3 py-3 px-5 rounded-2xl w-full" style={{ backgroundColor: "var(--bg-surface)" }}>
            <Avatar src="https://i.pravatar.cc/150?img=62" name="Alex Rivera" size={44} />
            <div className="text-left">
              <p className="font-semibold" style={{ color: "var(--text-primary)" }}>Alex Rivera</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Location sharing active</p>
            </div>
          </div>

          <Button variant={isGlow ? "glow" : "primary"} size="lg" className="w-full" onClick={onClose}>
            Done
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
