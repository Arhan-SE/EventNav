// Client-side rate limiter using localStorage monthly counters.
// Protects against a single browser session burning through the Mapbox free tier.
// For multi-user global quota protection, add a server-side Redis counter that
// wraps Mapbox API calls — client-side is sufficient at current scale (<3k attendees).

const KEY_LOADS = "eventnav_mb_loads";
const KEY_DIRECTIONS = "eventnav_mb_directions";

function monthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function getCount(prefix: string): number {
  try {
    return parseInt(localStorage.getItem(`${prefix}_${monthKey()}`) ?? "0", 10);
  } catch {
    return 0;
  }
}

function increment(prefix: string): void {
  try {
    const key = `${prefix}_${monthKey()}`;
    localStorage.setItem(key, String(getCount(prefix) + 1));
  } catch {
    // localStorage unavailable (private browsing, etc.) — allow load
  }
}

function monthlyLimit(envKey: string, defaultVal: number): number {
  return parseInt(process.env[envKey] ?? String(defaultVal), 10);
}

// ── Map loads ──────────────────────────────────────────────────────────────

const MAP_LIMIT = () => monthlyLimit("NEXT_PUBLIC_MAPBOX_MONTHLY_MAP_LOAD_LIMIT", 45000);

export function canLoadMap(): boolean {
  const count = getCount(KEY_LOADS);
  const limit = MAP_LIMIT();
  if (count >= limit * 0.8 && count < limit) {
    console.warn(`[EventNav] Mapbox map loads at ${Math.round((count / limit) * 100)}% of monthly quota (${count}/${limit})`);
  }
  return count < limit;
}

export function recordMapLoad(): void {
  increment(KEY_LOADS);
}

// ── Directions API ─────────────────────────────────────────────────────────

const DIRECTIONS_LIMIT = () => monthlyLimit("NEXT_PUBLIC_MAPBOX_MONTHLY_DIRECTIONS_LIMIT", 90000);

export function canCallDirections(): boolean {
  const count = getCount(KEY_DIRECTIONS);
  const limit = DIRECTIONS_LIMIT();
  if (count >= limit * 0.8 && count < limit) {
    console.warn(`[EventNav] Mapbox Directions at ${Math.round((count / limit) * 100)}% of monthly quota (${count}/${limit})`);
  }
  return count < limit;
}

export function recordDirectionsCall(): void {
  increment(KEY_DIRECTIONS);
}

// ── Usage stats (for diagnostics / admin UI) ───────────────────────────────

export function getUsageStats() {
  const mapLoads = getCount(KEY_LOADS);
  const directions = getCount(KEY_DIRECTIONS);
  const mapLimit = MAP_LIMIT();
  const dirLimit = DIRECTIONS_LIMIT();
  return {
    mapLoads,
    mapLimit,
    mapPct: Math.round((mapLoads / mapLimit) * 100),
    directions,
    dirLimit,
    dirPct: Math.round((directions / dirLimit) * 100),
    month: monthKey(),
  };
}
