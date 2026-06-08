"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

interface PhoneFrameProps {
  children: React.ReactNode;
  className?: string;
}

export function PhoneFrame({ children, className }: PhoneFrameProps) {
  const { isGlow } = useTheme();

  return (
    <div
      className="min-h-dvh w-full md:flex md:items-center md:justify-center md:py-8 md:px-4"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Desktop ambient glow for glow mode */}
      {isGlow && (
        <div
          className="pointer-events-none fixed inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(168,85,247,0.15) 0%, transparent 70%)",
          }}
        />
      )}

      <div
        className={cn(
          "relative w-full bg-base overflow-hidden",
          "md:w-[390px] md:min-h-[844px] md:max-h-[844px] md:rounded-[44px]",
          "min-h-dvh md:min-h-0",
          "md:shadow-[0_40px_120px_rgba(0,0,0,0.5)]",
          isGlow && "md:ring-1 md:ring-[rgba(0,212,255,0.2)]",
          className
        )}
        style={{ backgroundColor: "var(--bg-base)" }}
      >
        {children}
      </div>
    </div>
  );
}
