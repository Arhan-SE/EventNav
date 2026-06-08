import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

interface GpsPoint {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface HeatmapCell {
  lat: number;
  lng: number;
  intensity: number;
  count: number;
}

@Injectable()
export class GpsService {
  private readonly logger = new Logger(GpsService.name);

  // Grid resolution in degrees (~11m at equator)
  private readonly GRID_SIZE = 0.0001;

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async recordLocation(userId: string, point: GpsPoint, eventId?: string) {
    const now = new Date();

    // Store in DB for history
    await this.prisma.locationHistory.create({
      data: {
        userId,
        lat: point.lat,
        lng: point.lng,
        accuracy: point.accuracy,
        eventId,
        timestamp: now,
      },
    });

    // Update user's live position
    await this.prisma.user.update({
      where: { id: userId },
      data: { locationLat: point.lat, locationLng: point.lng, locationUpdatedAt: now },
    });

    // Update Redis live location (5 min TTL)
    await this.redis.set(
      `user:${userId}:location`,
      JSON.stringify({ lat: point.lat, lng: point.lng, timestamp: now.toISOString() }),
      300,
    );

    // Increment heatmap grid cell in Redis
    const cellKey = this.cellKey(point.lat, point.lng);
    await this.redis.client.incr(`heatmap:cell:${cellKey}`);
    await this.redis.client.expire(`heatmap:cell:${cellKey}`, 3600);

    // Publish live update so WebSocket broadcasts it to friends
    await this.redis.publish(
      'location_updates',
      JSON.stringify({ senderId: userId, lat: point.lat, lng: point.lng, timestamp: now.toISOString() }),
    );
  }

  async getLiveHeatmap(swLat: number, swLng: number, neLat: number, neLng: number): Promise<HeatmapCell[]> {
    // Pull real GPS data from last 30 min for the given bounding box
    const since = new Date(Date.now() - 30 * 60 * 1000);
    const points = await this.prisma.locationHistory.findMany({
      where: {
        timestamp: { gt: since },
        lat: { gte: swLat, lte: neLat },
        lng: { gte: swLng, lte: neLng },
      },
      select: { lat: true, lng: true },
      take: 5000,
    });

    // Aggregate into grid cells
    const cells = new Map<string, { lat: number; lng: number; count: number }>();
    for (const p of points) {
      const key = this.cellKey(p.lat, p.lng);
      const cellLat = Math.round(p.lat / this.GRID_SIZE) * this.GRID_SIZE;
      const cellLng = Math.round(p.lng / this.GRID_SIZE) * this.GRID_SIZE;
      const existing = cells.get(key) ?? { lat: cellLat, lng: cellLng, count: 0 };
      existing.count++;
      cells.set(key, existing);
    }

    const maxCount = Math.max(...Array.from(cells.values()).map(c => c.count), 1);
    return Array.from(cells.values()).map(c => ({
      lat: c.lat,
      lng: c.lng,
      count: c.count,
      intensity: c.count / maxCount,
    }));
  }

  async getZoneDensity(locationId: string): Promise<number> {
    const cached = await this.redis.get(`crowd:${locationId}:density`);
    if (cached !== null) return parseFloat(cached);

    const metric = await this.prisma.crowdMetric.findFirst({
      where: { locationId },
      orderBy: { timestamp: 'desc' },
    });
    return metric?.density ?? 0.1;
  }

  async updateZoneDensity(locationId: string, density: number) {
    await this.redis.set(`crowd:${locationId}:density`, density.toString(), 1800);
    await this.prisma.crowdMetric.create({ data: { locationId, density } });

    await this.redis.publish(
      'crowd_updates',
      JSON.stringify({ locationId, density, timestamp: new Date().toISOString() }),
    );
  }

  private cellKey(lat: number, lng: number): string {
    const cellLat = Math.round(lat / this.GRID_SIZE);
    const cellLng = Math.round(lng / this.GRID_SIZE);
    return `${cellLat}_${cellLng}`;
  }
}
