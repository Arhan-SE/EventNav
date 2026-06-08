"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/hooks/useTheme";

export default function SplashPage() {
  const router = useRouter();
  const { isAuthenticated, hasOnboarded } = useAuthStore();
  const { isGlow } = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated && hasOnboarded) {
        router.replace("/home");
      } else {
        router.replace("/onboarding");
      }
    }, 2400);
    return () => clearTimeout(timer);
  }, [isAuthenticated, hasOnboarded, router]);

  return (
    <div
      className="relative min-h-dvh flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Ambient glow orbs */}
      {isGlow && (
        <>
          <div
            className="absolute w-64 h-64 rounded-full blur-[80px] opacity-30 -top-16 -right-16"
            style={{ background: "var(--neon-purple)" }}
          />
          <div
            className="absolute w-48 h-48 rounded-full blur-[60px] opacity-20 bottom-24 -left-12"
            style={{ background: "var(--neon-blue)" }}
          />
        </>
      )}

      <div className="flex flex-col items-center gap-8 z-10">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        >
          <EventNavLogo isGlow={isGlow} />
        </motion.div>

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="text-center"
        >
          <h1
            className="text-3xl font-bold tracking-[-0.5px]"
            style={{
              color: "var(--text-primary)",
              textShadow: isGlow ? "0 0 30px rgba(0,212,255,0.4)" : "none",
            }}
          >
            EVENTNAV
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="mt-2 text-sm font-medium"
            style={{ color: "var(--text-secondary)" }}
          >
            Navigate Every Moment
          </motion.p>
        </motion.div>

        {/* Loading bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="w-32 h-0.5 rounded-full overflow-hidden"
          style={{ backgroundColor: "var(--border)" }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: "var(--accent)" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.8, delay: 0.9, ease: "easeInOut" }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function EventNavLogo({ isGlow }: { isGlow: boolean }) {
  return (
    <div className="relative w-24 h-24">
      <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isGlow ? "#00D4FF" : "#2563EB"} />
            <stop offset="100%" stopColor={isGlow ? "#A855F7" : "#1D4ED8"} />
          </linearGradient>
          {isGlow && (
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          )}
        </defs>

        {/* Map pin with arrow */}
        <motion.path
          d="M48 12 L48 60"
          stroke="url(#logoGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
          filter={isGlow ? "url(#glow)" : undefined}
        />
        <motion.path
          d="M30 28 L48 12 L66 28"
          stroke="url(#logoGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.23, 1, 0.32, 1] }}
          filter={isGlow ? "url(#glow)" : undefined}
        />

        {/* Pin bottom */}
        <motion.circle
          cx="48"
          cy="68"
          r="8"
          fill="url(#logoGrad)"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ transformOrigin: "48px 68px" }}
          filter={isGlow ? "url(#glow)" : undefined}
        />

        {/* Down arrow lines */}
        <motion.path
          d="M30 50 L48 66"
          stroke="url(#logoGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity={0.5}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 1.0 }}
        />
        <motion.path
          d="M66 50 L48 66"
          stroke="url(#logoGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity={0.5}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 1.0 }}
        />
      </svg>
    </div>
  );
}
