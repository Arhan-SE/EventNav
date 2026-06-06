export interface MapNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  floor: number;
  type: 'EXIT' | 'ROOM' | 'CORRIDOR' | 'ELEVATOR' | 'STAIRS' | 'MEDICAL' | 'SECURITY';
  accessible: boolean;
}

export interface RouteResult {
  distance: number;
  durationSeconds: number;
  totalCrowdFactor: number;
  path: MapNode[];
}

export class MapService {
  private static API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

  static async getRoute(
    token: string,
    venueId: string,
    startNodeId: string,
    endNodeId: string,
    avoidCrowds = false,
    accessibleOnly = false
  ): Promise<RouteResult> {
    const res = await fetch(`${this.API_URL}/navigation/route`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        venueId,
        startNodeId,
        endNodeId,
        avoidCrowds,
        accessibleOnly,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to fetch route');
    }

    return res.json();
  }

  static async getEmergencyRoute(
    token: string,
    venueId: string,
    currentLocId: string,
    accessibleOnly = false
  ): Promise<RouteResult> {
    const params = new URLSearchParams({
      venueId,
      currentLocId,
      accessibleOnly: accessibleOnly ? 'true' : 'false',
    });

    const res = await fetch(`${this.API_URL}/navigation/emergency?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to fetch emergency route');
    }

    return res.json();
  }
}
