'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { MapService, RouteResult, MapNode } from '@/services/map/map.service';

export const useMap = (venueId: string) => {
  const { token } = useAuth();
  const [currentFloor, setCurrentFloor] = useState<number>(1);
  const [startNodeId, setStartNodeId] = useState<string>('');
  const [endNodeId, setEndNodeId] = useState<string>('');
  const [avoidCrowds, setAvoidCrowds] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Automatically recalculate route when settings or endpoints shift
  const fetchRoute = useCallback(async () => {
    if (!token || !venueId || !startNodeId || !endNodeId) {
      setActiveRoute(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await MapService.getRoute(
        token,
        venueId,
        startNodeId,
        endNodeId,
        avoidCrowds,
        accessibleOnly
      );
      setActiveRoute(result);
    } catch (err: any) {
      setError(err.message || 'Error calculating route');
      setActiveRoute(null);
    } finally {
      setIsLoading(false);
    }
  }, [token, venueId, startNodeId, endNodeId, avoidCrowds, accessibleOnly]);

  useEffect(() => {
    fetchRoute();
  }, [fetchRoute]);

  const triggerEmergency = async (currentLocId: string) => {
    if (!token || !venueId || !currentLocId) return;

    setIsLoading(true);
    setError(null);
    setEmergencyMode(true);
    setStartNodeId(currentLocId);
    setEndNodeId(''); // destination is determined dynamically by backend exits
    try {
      const result = await MapService.getEmergencyRoute(
        token,
        venueId,
        currentLocId,
        accessibleOnly
      );
      setActiveRoute(result);
      if (result.path.length > 0) {
        setEndNodeId(result.path[result.path.length - 1].id);
      }
    } catch (err: any) {
      setError(err.message || 'Error calculating evacuation route');
      setActiveRoute(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearNavigation = () => {
    setStartNodeId('');
    setEndNodeId('');
    setActiveRoute(null);
    setIsNavigating(false);
    setEmergencyMode(false);
    setError(null);
  };

  return {
    currentFloor,
    setCurrentFloor,
    startNodeId,
    setStartNodeId,
    endNodeId,
    setEndNodeId,
    avoidCrowds,
    setAvoidCrowds,
    accessibleOnly,
    setAccessibleOnly,
    activeRoute,
    isNavigating,
    setIsNavigating,
    emergencyMode,
    setEmergencyMode,
    triggerEmergency,
    clearNavigation,
    isLoading,
    error,
    recalculateRoute: fetchRoute,
  };
};
