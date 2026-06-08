export const VENUE_NAME = "CityExpo International Convention Center";
export const VENUE_SHORT = "Event Central";
export const CURRENT_HALL = "Hall 3";

export const BOTTOM_NAV_TABS = [
  { id: "home", label: "Home", href: "/home" },
  { id: "map", label: "Map", href: "/map" },
  { id: "statistics", label: "Stats", href: "/statistics" },
  { id: "friends", label: "Friends", href: "/friends" },
  { id: "profile", label: "Profile", href: "/profile" },
] as const;

export const CROWD_COLORS = {
  low: "#10B981",
  moderate: "#F59E0B",
  high: "#EF4444",
  packed: "#7C3AED",
} as const;

export const PIE_COLORS = [
  "#3B82F6",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#64748B",
] as const;

export const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
  mass: 0.8,
};

export const EASE_OUT_EXPO = [0.23, 1, 0.32, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
