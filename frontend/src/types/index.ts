export type Theme = "light" | "dark" | "glow";

export type CrowdLevel = "low" | "moderate" | "high" | "packed";

export type RouteType = "fastest" | "least-crowded" | "accessible";

export type EventCategory = "concert" | "talk" | "exhibition" | "workshop" | "food" | "networking";

export type FriendStatus = "online" | "offline" | "sharing";

export interface Venue {
  id: string;
  name: string;
  hall: string;
  zone: string;
  x: number;
  y: number;
  capacity: number;
  crowdLevel: CrowdLevel;
  currentAttendees: number;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  venueName: string;
  hall: string;
  startTime: Date;
  endTime: Date;
  capacity: number;
  currentAttendees: number;
  crowdLevel: CrowdLevel;
  speakers?: string[];
  tags: string[];
  isFeatured?: boolean;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: FriendStatus;
  location?: {
    hall: string;
    zone: string;
    distance: number;
    lastSeen: Date;
  };
  shareExpiry?: Date;
}

export interface TurnByTurnStep {
  instruction: string;
  distance: number;
  landmark: string;
  direction: "left" | "right" | "straight" | "arrive";
}

export interface Route {
  id: string;
  type: RouteType;
  duration: number;
  distance: number;
  crowdScore: number;
  steps: TurnByTurnStep[];
}

export interface ZoneStat {
  zone: string;
  percentage: number;
  count: number;
  color: string;
}

export interface HourlyData {
  hour: number;
  count: number;
  forecast?: boolean;
}

export interface HeatCell {
  x: number;
  y: number;
  intensity: number;
}

export interface EmergencyPoint {
  id: string;
  type: "exit" | "medical" | "security";
  name: string;
  distance: number;
  hall: string;
  direction: string;
}
