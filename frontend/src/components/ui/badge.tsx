import { cn } from "@/lib/utils";
import type { CrowdLevel } from "@/types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "crowd" | "outline" | "live";
  crowdLevel?: CrowdLevel;
  className?: string;
}

const crowdColors: Record<CrowdLevel, { bg: string; color: string }> = {
  low: { bg: "rgba(16,185,129,0.12)", color: "var(--crowd-low)" },
  moderate: { bg: "rgba(245,158,11,0.12)", color: "var(--crowd-moderate)" },
  high: { bg: "rgba(239,68,68,0.12)", color: "var(--crowd-high)" },
  packed: { bg: "rgba(124,58,237,0.12)", color: "var(--crowd-packed)" },
};

export function Badge({ children, variant = "default", crowdLevel, className }: BadgeProps) {
  const crowdStyle = crowdLevel ? crowdColors[crowdLevel] : null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold",
        className
      )}
      style={
        variant === "crowd" && crowdStyle
          ? { backgroundColor: crowdStyle.bg, color: crowdStyle.color }
          : variant === "live"
          ? { backgroundColor: "rgba(16,185,129,0.12)", color: "#10B981" }
          : variant === "outline"
          ? { border: "1px solid var(--border)", color: "var(--text-secondary)", backgroundColor: "transparent" }
          : { backgroundColor: "var(--accent-light)", color: "var(--accent)" }
      }
    >
      {variant === "live" && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-live-pulse" />
      )}
      {children}
    </span>
  );
}
