"use client";

import { useState } from "react";
import { MagnifyingGlass, SlidersHorizontal, Microphone } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  showFilter?: boolean;
  className?: string;
}

export function SearchBar({
  placeholder = "Where do you want to go?",
  onSearch,
  showFilter = true,
  className,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");

  return (
    <motion.div
      animate={{ scale: focused ? 1.01 : 1 }}
      transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
      className={cn("flex items-center gap-2", className)}
    >
      <div
        className="flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-150"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: focused ? "var(--accent)" : "var(--border)",
          boxShadow: focused ? `0 0 0 2px var(--accent-light)` : "var(--shadow-sm)",
        }}
      >
        <MagnifyingGlass
          size={18}
          weight="bold"
          style={{ color: focused ? "var(--accent)" : "var(--text-muted)", flexShrink: 0 }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onSearch?.(e.target.value);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:font-normal"
          style={{
            color: "var(--text-primary)",
          }}
        />
        <button className="flex-shrink-0">
          <Microphone size={18} style={{ color: "var(--text-muted)" }} />
        </button>
      </div>

      {showFilter && (
        <button
          className="flex items-center justify-center w-12 h-12 rounded-2xl border flex-shrink-0 transition-transform active:scale-95"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border)",
          }}
        >
          <SlidersHorizontal size={18} style={{ color: "var(--text-secondary)" }} />
        </button>
      )}
    </motion.div>
  );
}
