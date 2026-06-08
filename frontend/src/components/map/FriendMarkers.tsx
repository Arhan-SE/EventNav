"use client";

import { Marker } from "react-map-gl";
import { VENUE_CENTER } from "@/lib/mapbox";
import { DEMO_FRIENDS } from "@/lib/demo-data/friends";

interface FriendMarkersProps {
  isGlow: boolean;
}

// Demo positions around the venue for sharing friends
const DEMO_POSITIONS: [number, number][] = [
  [VENUE_CENTER[0] - 0.0022, VENUE_CENTER[1] + 0.0026], // Main Stage
  [VENUE_CENTER[0] - 0.0022, VENUE_CENTER[1] - 0.0012], // Food Court
  [VENUE_CENTER[0] + 0.0021, VENUE_CENTER[1] + 0.0026], // Conference Hall
];

export function FriendMarkers({ isGlow }: FriendMarkersProps) {
  const sharingFriends = DEMO_FRIENDS.filter((f) => f.status === "sharing").slice(0, 3);

  return (
    <>
      {sharingFriends.map((friend, i) => {
        const pos = DEMO_POSITIONS[i] ?? DEMO_POSITIONS[0];
        return (
          <Marker
            key={friend.id}
            longitude={pos[0]}
            latitude={pos[1]}
            anchor="center"
          >
            <div
              className="relative flex items-center justify-center"
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: isGlow
                  ? "linear-gradient(135deg, #A855F7, #7C3AED)"
                  : "#7C3AED",
                border: "2px solid white",
                boxShadow: isGlow
                  ? "0 0 12px rgba(168,85,247,0.6), 0 2px 8px rgba(0,0,0,0.4)"
                  : "0 2px 8px rgba(0,0,0,0.35)",
                fontSize: 11,
                fontWeight: 700,
                color: "white",
                cursor: "pointer",
              }}
              title={friend.name}
            >
              {friend.name[0]}
              {/* Online indicator */}
              <span
                style={{
                  position: "absolute",
                  bottom: -1,
                  right: -1,
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  backgroundColor: "#10B981",
                  border: "1.5px solid white",
                }}
              />
            </div>
          </Marker>
        );
      })}
    </>
  );
}
