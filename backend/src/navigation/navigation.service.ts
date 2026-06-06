import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

interface MapNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  floor: number;
  type: 'EXIT' | 'ROOM' | 'CORRIDOR' | 'ELEVATOR' | 'STAIRS' | 'MEDICAL' | 'SECURITY';
  accessible: boolean;
}

interface MapEdge {
  from: string;
  to: string;
  distance: number;
}

interface VenueMapData {
  nodes: MapNode[];
  edges: MapEdge[];
}

export class RouteRequestDto {
  venueId!: string;
  startNodeId!: string;
  endNodeId!: string;
  avoidCrowds?: boolean;
  accessibleOnly?: boolean;
}

@Injectable()
export class NavigationService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async calculateRoute(dto: RouteRequestDto) {
    const venue = await this.prisma.venue.findUnique({
      where: { id: dto.venueId },
    });
    if (!venue) {
      throw new NotFoundException(`Venue with ID ${dto.venueId} not found`);
    }

    const mapData = venue.mapData as unknown as VenueMapData;
    if (!mapData || !mapData.nodes || !mapData.edges) {
      throw new BadRequestException('Venue does not have valid map data configuration');
    }

    const { nodes, edges } = mapData;

    const startNode = nodes.find(n => n.id === dto.startNodeId);
    const endNode = nodes.find(n => n.id === dto.endNodeId);

    if (!startNode || !endNode) {
      throw new NotFoundException('Start or end node not found in venue map');
    }

    // Fetch crowd density updates from Redis/DB
    const densities = await this.getCrowdDensities(nodes.map(n => n.id));

    // Run Dijkstra routing
    const result = this.runDijkstra(
      nodes,
      edges,
      dto.startNodeId,
      dto.endNodeId,
      densities,
      !!dto.avoidCrowds,
      !!dto.accessibleOnly
    );

    if (!result) {
      throw new NotFoundException('No viable route found with requested constraints');
    }

    // Save routing request history to DB for route optimization analytics
    await this.prisma.route.upsert({
      where: {
        startNode_endNode: {
          startNode: dto.startNodeId,
          endNode: dto.endNodeId,
        },
      },
      update: {
        pathData: result.path as any,
        crowdFactor: result.totalCrowdFactor,
      },
      create: {
        startNode: dto.startNodeId,
        endNode: dto.endNodeId,
        pathData: result.path as any,
        crowdFactor: result.totalCrowdFactor,
      },
    }).catch(() => {}); // non-blocking

    return {
      distance: result.totalDistance,
      durationSeconds: Math.round(result.totalDistance / 1.4), // average walking speed 1.4m/s
      totalCrowdFactor: result.totalCrowdFactor,
      path: result.path, // Array of MapNode elements
    };
  }

  private async getCrowdDensities(locationIds: string[]): Promise<Record<string, number>> {
    const densities: Record<string, number> = {};
    
    for (const locId of locationIds) {
      // Check Redis first for real-time occupancy
      const cached = await this.redisService.get(`crowd:${locId}:density`);
      if (cached !== null) {
        densities[locId] = parseFloat(cached);
      } else {
        // Fallback to database
        const latestMetric = await this.prisma.crowdMetric.findFirst({
          where: { locationId: locId },
          orderBy: { timestamp: 'desc' },
        });
        densities[locId] = latestMetric ? latestMetric.density : 0.1; // default to low density
      }
    }
    
    return densities;
  }

  private runDijkstra(
    nodes: MapNode[],
    edges: MapEdge[],
    startId: string,
    endId: string,
    densities: Record<string, number>,
    avoidCrowds: boolean,
    accessibleOnly: boolean
  ) {
    const nodeMap = new Map<string, MapNode>(nodes.map(n => [n.id, n]));
    
    // Build adjacency list representation
    const adj: Record<string, { to: string; weight: number }[]> = {};
    for (const node of nodes) {
      adj[node.id] = [];
    }

    for (const edge of edges) {
      const fromNode = nodeMap.get(edge.from);
      const toNode = nodeMap.get(edge.to);

      if (!fromNode || !toNode) continue;

      // Accessibility filter: skip stairs if accessibleOnly is true
      if (accessibleOnly && (fromNode.type === 'STAIRS' || toNode.type === 'STAIRS' || !fromNode.accessible || !toNode.accessible)) {
        continue;
      }

      // Calculate weight based on physical distance
      let weight = edge.distance;

      // Congestion scaling factor: multiply weight in crowded corridors to steer navigation around crowds
      if (avoidCrowds) {
        const toDensity = densities[edge.to] || 0;
        // Congestion multiplier up to 6x normal weight for max occupancy (density=1.0)
        const crowdMultiplier = 1.0 + (toDensity * 5.0);
        weight *= crowdMultiplier;
      }

      adj[edge.from].push({ to: edge.to, weight });
      // Assume bi-directional walking routes
      adj[edge.to].push({ to: edge.from, weight });
    }

    // Dijkstra states
    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const visited = new Set<string>();

    for (const node of nodes) {
      distances[node.id] = Infinity;
      previous[node.id] = null;
    }
    distances[startId] = 0;

    while (visited.size < nodes.length) {
      // Find unvisited node with smallest distance
      let currId: string | null = null;
      let minDistance = Infinity;

      for (const node of nodes) {
        if (!visited.has(node.id) && distances[node.id] < minDistance) {
          minDistance = distances[node.id];
          currId = node.id;
        }
      }

      if (currId === null || minDistance === Infinity) {
        break;
      }

      if (currId === endId) {
        break; // reached target
      }

      visited.add(currId);

      const neighbors = adj[currId] || [];
      for (const neighbor of neighbors) {
        if (visited.has(neighbor.to)) continue;
        
        const newDist = distances[currId] + neighbor.weight;
        if (newDist < distances[neighbor.to]) {
          distances[neighbor.to] = newDist;
          previous[neighbor.to] = currId;
        }
      }
    }

    // No path found
    if (distances[endId] === Infinity) {
      return null;
    }

    // Reconstruct route
    const pathIds: string[] = [];
    let curr: string | null = endId;
    while (curr !== null) {
      pathIds.push(curr);
      curr = previous[curr];
    }
    pathIds.reverse();

    const pathNodes = pathIds.map(id => nodeMap.get(id)!).filter(Boolean);

    // Calculate details
    let totalDistance = 0;
    let totalCrowdFactor = 0;
    for (let i = 0; i < pathIds.length - 1; i++) {
      const u = pathIds[i];
      const v = pathIds[i + 1];
      const edge = edges.find(e => (e.from === u && e.to === v) || (e.from === v && e.to === u));
      if (edge) {
        totalDistance += edge.distance;
      }
      totalCrowdFactor += densities[v] || 0.1;
    }

    return {
      totalDistance,
      totalCrowdFactor: totalCrowdFactor / (pathIds.length || 1),
      path: pathNodes,
    };
  }

  async getEmergencyExitRoute(venueId: string, currentLocId: string, accessibleOnly = false) {
    const venue = await this.prisma.venue.findUnique({
      where: { id: venueId },
    });
    if (!venue) throw new NotFoundException('Venue not found');

    const mapData = venue.mapData as unknown as VenueMapData;
    if (!mapData || !mapData.nodes) throw new BadRequestException('Invalid venue map data');

    // Find all nodes of type "EXIT"
    const exits = mapData.nodes.filter(n => n.type === 'EXIT');
    if (exits.length === 0) {
      throw new NotFoundException('No exits designated in the venue map data');
    }

    // Calculate route to each exit and pick the shortest
    let shortestRoute: any = null;
    let minDistance = Infinity;

    for (const exit of exits) {
      try {
        const route = await this.calculateRoute({
          venueId,
          startNodeId: currentLocId,
          endNodeId: exit.id,
          avoidCrowds: true, // critical in emergencies to avoid bottlenecks
          accessibleOnly,
        });

        if (route.distance < minDistance) {
          minDistance = route.distance;
          shortestRoute = route;
        }
      } catch (err) {
        // Exit might be unreachable, skip
      }
    }

    if (!shortestRoute) {
      throw new NotFoundException('Could not calculate any valid exit route');
    }

    return shortestRoute;
  }
}
