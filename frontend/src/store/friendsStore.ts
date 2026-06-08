import { create } from "zustand";

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: "online" | "offline" | "sharing";
  location?: { hall: string; distance: number };
  shareExpiry?: Date;
}

interface FriendsStore {
  friends: Friend[];
  sharingActive: boolean;
  shareExpiresAt: Date | null;

  startSharing: () => void;
  stopSharing: () => void;
}

export const useFriendsStore = create<FriendsStore>((set) => ({
  friends: [],
  sharingActive: true,
  shareExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),

  startSharing: () =>
    set({ sharingActive: true, shareExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) }),
  stopSharing: () => set({ sharingActive: false, shareExpiresAt: null }),
}));
