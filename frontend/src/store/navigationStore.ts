import { create } from "zustand";

type RouteType = "fastest" | "least-crowded" | "accessible";
type MapLayer = "default" | "heatmap" | "satellite";

interface NavigationStore {
  isNavigating: boolean;
  destination: string | null;
  routeType: RouteType;
  activeLayer: MapLayer;
  currentStep: number;
  showTurnByTurn: boolean;

  startNavigation: (destination: string) => void;
  endNavigation: () => void;
  setRouteType: (type: RouteType) => void;
  setActiveLayer: (layer: MapLayer) => void;
  nextStep: () => void;
  setShowTurnByTurn: (show: boolean) => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  isNavigating: false,
  destination: null,
  routeType: "fastest",
  activeLayer: "default",
  currentStep: 0,
  showTurnByTurn: false,

  startNavigation: (destination) =>
    set({ isNavigating: true, destination, currentStep: 0, showTurnByTurn: true }),
  endNavigation: () =>
    set({ isNavigating: false, destination: null, currentStep: 0, showTurnByTurn: false }),
  setRouteType: (routeType) => set({ routeType }),
  setActiveLayer: (activeLayer) => set({ activeLayer }),
  nextStep: () => set((s) => ({ currentStep: s.currentStep + 1 })),
  setShowTurnByTurn: (showTurnByTurn) => set({ showTurnByTurn }),
}));
