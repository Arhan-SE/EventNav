import type { ZoneStat, HourlyData, HeatCell } from "@/types";

export const TOTAL_VISITORS = 12456;
export const ACTIVE_NOW = 8243;
export const PEAK_TIME = "2:00 PM – 4:00 PM";
export const PEAK_CHANGE = "+18%";

export const ZONE_STATS: ZoneStat[] = [
  { zone: "Main Stage", percentage: 35, count: 4360, color: "#3B82F6" },
  { zone: "Food Court", percentage: 25, count: 3114, color: "#8B5CF6" },
  { zone: "Hall 3", percentage: 20, count: 2491, color: "#10B981" },
  { zone: "Rest Area", percentage: 10, count: 1246, color: "#F59E0B" },
  { zone: "Others", percentage: 10, count: 1245, color: "#64748B" },
];

export const HOURLY_DATA: HourlyData[] = [
  { hour: 8, count: 320 },
  { hour: 9, count: 780 },
  { hour: 10, count: 1820 },
  { hour: 11, count: 3240 },
  { hour: 12, count: 5100 },
  { hour: 13, count: 6830 },
  { hour: 14, count: 8243 },
  { hour: 15, count: 7890 },
  { hour: 16, count: 7210 },
  { hour: 17, count: 6430 },
  { hour: 18, count: 5870 },
  { hour: 19, count: 6120 },
  { hour: 20, count: 7440 },
  { hour: 21, count: 8100, forecast: true },
  { hour: 22, count: 7600, forecast: true },
  { hour: 23, count: 5900, forecast: true },
];

export const HEATMAP_GRID: HeatCell[][] = (() => {
  const grid: HeatCell[][] = [];
  const hotspots = [
    { x: 5, y: 2, intensity: 0.95 },
    { x: 4, y: 2, intensity: 0.88 },
    { x: 5, y: 3, intensity: 0.82 },
    { x: 2, y: 6, intensity: 0.79 },
    { x: 3, y: 6, intensity: 0.72 },
    { x: 7, y: 5, intensity: 0.65 },
    { x: 5, y: 9, intensity: 0.55 },
    { x: 3, y: 8, intensity: 0.42 },
  ];

  for (let y = 0; y < 10; y++) {
    const row: HeatCell[] = [];
    for (let x = 0; x < 10; x++) {
      let intensity = 0.05 + Math.random() * 0.15;
      for (const hotspot of hotspots) {
        const dist = Math.sqrt((x - hotspot.x) ** 2 + (y - hotspot.y) ** 2);
        if (dist < 2.5) {
          intensity = Math.max(intensity, hotspot.intensity * (1 - dist / 2.5));
        }
      }
      row.push({ x, y, intensity: Math.min(1, intensity) });
    }
    grid.push(row);
  }
  return grid;
})();

export const WEEKLY_DATA: HourlyData[] = [
  { hour: 0, count: 42300 },
  { hour: 1, count: 51200 },
  { hour: 2, count: 68400 },
  { hour: 3, count: 72100 },
  { hour: 4, count: 89300 },
  { hour: 5, count: 94600 },
  { hour: 6, count: 78200 },
];

export const MONTHLY_DATA: HourlyData[] = [
  { hour: 0, count: 184000 },
  { hour: 1, count: 210000 },
  { hour: 2, count: 265000 },
  { hour: 3, count: 301000 },
];
