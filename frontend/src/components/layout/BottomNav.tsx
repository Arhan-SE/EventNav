"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  House,
  MapPin,
  ChartPie,
  UsersThree,
  User,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

const TABS = [
  { id: "home", label: "Home", href: "/home", Icon: House },
  { id: "map", label: "Map", Icon: MapPin, href: "/map" },
  { id: "statistics", label: "Stats", Icon: ChartPie, href: "/statistics" },
  { id: "friends", label: "Friends", Icon: UsersThree, href: "/friends" },
  { id: "profile", label: "Profile", Icon: User, href: "/profile" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { isGlow } = useTheme();

  const activeTab = TABS.find((t) => pathname.startsWith(t.href))?.id ?? "home";

  return (
    <nav
      className="nav-bar fixed bottom-0 left-1/2 -translate-x-1/2 w-full md:w-[390px] z-50 px-2 pb-safe"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}
    >
      <div className="flex items-center justify-around py-2">
        {TABS.map(({ id, label, href, Icon }) => {
          const isActive = activeTab === id;

          return (
            <Link key={id} href={href} className="relative flex flex-col items-center min-w-[60px]">
              <motion.div
                className="flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-2xl"
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className={cn(
                      "absolute inset-0 rounded-2xl",
                      isGlow
                        ? "bg-[rgba(0,212,255,0.12)]"
                        : "bg-[var(--accent-light)]"
                    )}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                <Icon
                  weight={isActive ? "fill" : "regular"}
                  size={22}
                  className="relative z-10 transition-colors duration-150"
                  style={{
                    color: isActive
                      ? "var(--accent)"
                      : "var(--text-muted)",
                  }}
                />
                <span
                  className="relative z-10 text-[10px] font-medium transition-colors duration-150"
                  style={{
                    color: isActive ? "var(--accent)" : "var(--text-muted)",
                  }}
                >
                  {label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
