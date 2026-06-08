"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Users, NavigationArrow, ChartPie, Warning } from "@phosphor-icons/react";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";

const SLIDES = [
  {
    id: 0,
    Icon: NavigationArrow,
    title: "Navigate Your\nWay",
    description:
      "Real-time routing through any venue. Avoid crowds, find the fastest path, or choose the scenic route.",
    color: "#2563EB",
    glowColor: "#00D4FF",
    bg: "linear-gradient(135deg, #0D1B2A 0%, #1A2E44 100%)",
    glowBg: "linear-gradient(135deg, #080B14 0%, #0E1A30 100%)",
  },
  {
    id: 1,
    Icon: Users,
    title: "Find Friends\nInstantly",
    description:
      "Connect via QR code and track your crew in real time. Share your location with a tap and revoke it anytime.",
    color: "#7C3AED",
    glowColor: "#A855F7",
    bg: "linear-gradient(135deg, #0D1B2A 0%, #1E1232 100%)",
    glowBg: "linear-gradient(135deg, #080B14 0%, #160E28 100%)",
  },
  {
    id: 2,
    Icon: ChartPie,
    title: "Crowd\nIntelligence",
    description:
      "Live crowd density maps, peak time forecasts, and heatmaps so you can move smarter at any event.",
    color: "#10B981",
    glowColor: "#00FF87",
    bg: "linear-gradient(135deg, #0D1B2A 0%, #0A2018 100%)",
    glowBg: "linear-gradient(135deg, #080B14 0%, #0A1A12 100%)",
  },
  {
    id: 3,
    Icon: Warning,
    title: "Emergency\nNavigation",
    description:
      "One tap to the nearest exit, medical station, or security point. Safety intelligence built into every route.",
    color: "#EF4444",
    glowColor: "#FF2D78",
    bg: "linear-gradient(135deg, #0D1B2A 0%, #2A1010 100%)",
    glowBg: "linear-gradient(135deg, #080B14 0%, #1A080A 100%)",
  },
];

export default function OnboardingPage() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const router = useRouter();
  const { completeOnboarding } = useAuthStore();
  const { isGlow } = useTheme();

  const slide = SLIDES[current];
  const isLast = current === SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      completeOnboarding();
      router.replace("/home");
    } else {
      setDirection(1);
      setCurrent((c) => c + 1);
    }
  };

  const goSkip = () => {
    completeOnboarding();
    router.replace("/home");
  };

  return (
    <div
      className="min-h-dvh flex flex-col relative overflow-hidden"
      style={{ background: isGlow ? slide.glowBg : slide.bg, transition: "background 0.5s ease" }}
    >
      {/* Ambient orb */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-[100px] opacity-20 pointer-events-none"
          style={{ backgroundColor: isGlow ? slide.glowColor : slide.color }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.2 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.5 }}
        />
      </AnimatePresence>

      {/* Skip */}
      <div className="flex justify-end px-6 pt-14 z-10">
        <button
          onClick={goSkip}
          className="text-sm font-medium px-3 py-1.5 rounded-xl transition-opacity opacity-60 hover:opacity-100"
          style={{ color: "var(--text-secondary)" }}
        >
          Skip
        </button>
      </div>

      {/* Slide content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 z-10">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 40 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-col items-center text-center gap-8"
          >
            {/* Icon */}
            <div
              className="w-28 h-28 rounded-[32px] flex items-center justify-center"
              style={{
                backgroundColor: `${isGlow ? slide.glowColor : slide.color}18`,
                border: `1px solid ${isGlow ? slide.glowColor : slide.color}30`,
                boxShadow: isGlow
                  ? `0 0 40px ${slide.glowColor}25`
                  : `0 8px 32px ${slide.color}25`,
              }}
            >
              <slide.Icon
                size={52}
                weight="fill"
                style={{ color: isGlow ? slide.glowColor : slide.color }}
              />
            </div>

            {/* Text */}
            <div className="space-y-3">
              <h2
                className="text-[32px] font-bold leading-tight tracking-tight whitespace-pre-line"
                style={{ color: "var(--text-primary)" }}
              >
                {slide.title}
              </h2>
              <p
                className="text-base leading-relaxed max-w-xs"
                style={{ color: "var(--text-secondary)" }}
              >
                {slide.description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom */}
      <div className="px-6 pb-12 z-10 space-y-6">
        {/* Dots */}
        <div className="flex justify-center gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > current ? 1 : -1);
                setCurrent(i);
              }}
            >
              <motion.div
                animate={{
                  width: i === current ? 24 : 8,
                  opacity: i === current ? 1 : 0.3,
                }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="h-2 rounded-full"
                style={{ backgroundColor: isGlow ? slide.glowColor : slide.color }}
              />
            </button>
          ))}
        </div>

        {/* CTA */}
        <Button
          variant={isGlow ? "glow" : "primary"}
          size="lg"
          onClick={goNext}
          className="w-full"
          style={
            !isGlow
              ? { backgroundColor: isLast ? slide.color : "var(--accent)" }
              : undefined
          }
        >
          {isLast ? "Get Started" : "Continue"}
          <ArrowRight size={18} weight="bold" />
        </Button>

        {/* Auth link */}
        <p className="text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <button
            onClick={() => router.push("/login")}
            className="font-semibold"
            style={{ color: "var(--accent)" }}
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
