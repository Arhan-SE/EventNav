import type { Route } from "@/types";

export const DEMO_ROUTES: Route[] = [
  {
    id: "route_fastest",
    type: "fastest",
    duration: 5,
    distance: 350,
    crowdScore: 72,
    steps: [
      { instruction: "Head north through Hall 3", distance: 80, landmark: "Entrance B", direction: "straight" },
      { instruction: "Turn right at the food stands", distance: 120, landmark: "Food Court", direction: "right" },
      { instruction: "Continue straight past Hall 2", distance: 100, landmark: "Hall 2 Sign", direction: "straight" },
      { instruction: "Turn left at the main corridor", distance: 50, landmark: "Info Desk", direction: "left" },
      { instruction: "Arrive at Main Stage", distance: 0, landmark: "Main Stage Gate", direction: "arrive" },
    ],
  },
  {
    id: "route_least_crowded",
    type: "least-crowded",
    duration: 7,
    distance: 480,
    crowdScore: 31,
    steps: [
      { instruction: "Exit via the south passage", distance: 60, landmark: "Emergency Exit C", direction: "right" },
      { instruction: "Walk through the outdoor path", distance: 180, landmark: "Outdoor Garden", direction: "straight" },
      { instruction: "Enter via the west entrance", distance: 120, landmark: "West Gate", direction: "left" },
      { instruction: "Follow the blue floor signs", distance: 80, landmark: "Blue Route Markers", direction: "straight" },
      { instruction: "Arrive at Main Stage (rear)", distance: 0, landmark: "Main Stage West Wing", direction: "arrive" },
    ],
  },
  {
    id: "route_accessible",
    type: "accessible",
    duration: 6,
    distance: 410,
    crowdScore: 48,
    steps: [
      { instruction: "Take the accessible ramp at Gate A", distance: 40, landmark: "Gate A Ramp", direction: "straight" },
      { instruction: "Use the lift to level 1", distance: 20, landmark: "Lift 1A", direction: "straight" },
      { instruction: "Turn left along the accessible corridor", distance: 150, landmark: "Accessible Route Signs", direction: "left" },
      { instruction: "Continue to the main plaza", distance: 150, landmark: "Central Plaza", direction: "straight" },
      { instruction: "Arrive at Main Stage (accessible entrance)", distance: 0, landmark: "Priority Access Gate", direction: "arrive" },
    ],
  },
];

export const CURRENT_STEP = {
  instruction: "Turn right",
  distance: 120,
  landmark: "Main Stage",
  direction: "right" as const,
  progress: 0.35,
  totalDuration: 5,
  totalDistance: 350,
};
