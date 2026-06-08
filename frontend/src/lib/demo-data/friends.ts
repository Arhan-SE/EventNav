import type { Friend } from "@/types";

const now = new Date();

export const DEMO_FRIENDS: Friend[] = [
  {
    id: "fr_1",
    name: "Sarah Johnson",
    avatar: "https://i.pravatar.cc/150?img=47",
    status: "sharing",
    location: { hall: "Main Stage", zone: "Hall 1", distance: 43, lastSeen: new Date(now.getTime() - 30000) },
    shareExpiry: new Date(now.getTime() + 90 * 60 * 1000),
  },
  {
    id: "fr_2",
    name: "Mike Davis",
    avatar: "https://i.pravatar.cc/150?img=51",
    status: "sharing",
    location: { hall: "Food Court", zone: "Hall 2", distance: 112, lastSeen: new Date(now.getTime() - 60000) },
    shareExpiry: new Date(now.getTime() + 45 * 60 * 1000),
  },
  {
    id: "fr_3",
    name: "Emily Brown",
    avatar: "https://i.pravatar.cc/150?img=48",
    status: "online",
    location: { hall: "Hall 3", zone: "Hall 3", distance: 287, lastSeen: new Date(now.getTime() - 5 * 60 * 1000) },
  },
  {
    id: "fr_4",
    name: "Carlos Mendez",
    avatar: "https://i.pravatar.cc/150?img=60",
    status: "sharing",
    location: { hall: "Rest Area", zone: "West Wing", distance: 180, lastSeen: new Date(now.getTime() - 2 * 60 * 1000) },
    shareExpiry: new Date(now.getTime() + 120 * 60 * 1000),
  },
  {
    id: "fr_5",
    name: "Aisha Rahman",
    avatar: "https://i.pravatar.cc/150?img=44",
    status: "online",
  },
  {
    id: "fr_6",
    name: "Tom Chen",
    avatar: "https://i.pravatar.cc/150?img=53",
    status: "offline",
  },
  {
    id: "fr_7",
    name: "Priya Nair",
    avatar: "https://i.pravatar.cc/150?img=45",
    status: "sharing",
    location: { hall: "Registration Desk", zone: "Lobby", distance: 340, lastSeen: new Date(now.getTime() - 10 * 60 * 1000) },
    shareExpiry: new Date(now.getTime() + 30 * 60 * 1000),
  },
  {
    id: "fr_8",
    name: "Jordan Walsh",
    avatar: "https://i.pravatar.cc/150?img=56",
    status: "online",
    location: { hall: "Main Stage", zone: "Hall 1", distance: 67, lastSeen: new Date(now.getTime() - 45000) },
  },
];

export const LIVE_FRIENDS = DEMO_FRIENDS.filter((f) => f.status === "sharing");
export const NEARBY_FRIENDS = DEMO_FRIENDS.filter((f) => f.location && f.location.distance < 200);
