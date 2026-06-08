"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScreenHeaderProps {
  title?: string;
  showBack?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
  transparent?: boolean;
}

export function ScreenHeader({
  title,
  showBack = false,
  rightSlot,
  className,
  transparent = false,
}: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        "flex items-center justify-between px-5 py-4",
        !transparent && "bg-base border-b border-theme",
        transparent && "absolute top-0 left-0 right-0 z-20",
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        {showBack && (
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-surface border border-theme flex-shrink-0 transition-transform active:scale-95"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
          >
            <ArrowLeft size={18} style={{ color: "var(--text-primary)" }} />
          </button>
        )}
        {title && (
          <h1
            className="text-[17px] font-semibold truncate"
            style={{ color: "var(--text-primary)" }}
          >
            {title}
          </h1>
        )}
      </div>

      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </motion.header>
  );
}
