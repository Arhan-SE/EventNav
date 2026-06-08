"use client";

import { useEffect } from "react";
import { useThemeStore, type Theme } from "@/store/themeStore";

export function useTheme() {
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return {
    theme,
    setTheme,
    isLight: theme === "light",
    isDark: theme === "dark",
    isGlow: theme === "glow",
  };
}

export type { Theme };
