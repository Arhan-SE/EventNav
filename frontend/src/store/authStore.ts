import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  badgeLevel: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  login: (user: User) => void;
  logout: () => void;
  completeOnboarding: () => void;
}

const DEMO_USER: User = {
  id: "usr_1",
  name: "John",
  email: "john@eventnav.app",
  avatar: "https://i.pravatar.cc/150?img=33",
  badgeLevel: "Festival Explorer",
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: DEMO_USER,
      isAuthenticated: true,
      hasOnboarded: false,
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      completeOnboarding: () => set({ hasOnboarded: true }),
    }),
    {
      name: "eventnav-auth",
    }
  )
);
