import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

interface HeatmapPoint {
  locationId: string;
  name: string;
  lat: number;
  lng: number;
  density: number; // 0 to 1
  count: number; // count of people
  floor: number;
}

@Injectable()
export class StatisticsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async getCrowdStats() {
    // Return occupancy per zone
    const latestMetrics = await this.prisma.crowdMetric.findMany({
      distinct: ['locationId'],
      orderBy: {
        timestamp: 'desc',
      },
    });

    if (latestMetrics.length === 0) {
      // Seed fallback mock stats if none exist
      return this.generateMockCrowdStats();
    }

    return latestMetrics.map(m => ({
      locationId: m.locationId,
      density: m.density,
      occupancyPercentage: Math.round(m.density * 100),
      status: m.density > 0.8 ? 'CRITICAL' : m.density > 0.5 ? 'WARNING' : 'NORMAL',
    }));
  }

  async getHeatmap() {
    // Fetch all active venues or a default venue
    const venue = await this.prisma.venue.findFirst();
    if (!venue) {
      return this.generateMockHeatmap();
    }

    const mapData = venue.mapData as any;
    if (!mapData || !mapData.nodes) {
      return this.generateMockHeatmap();
    }

    const heatmapPoints: HeatmapPoint[] = [];

    for (const node of mapData.nodes) {
      if (node.type === 'CORRIDOR' || node.type === 'ROOM' || node.type === 'EXIT') {
        const cachedDensity = await this.redisService.get(`crowd:${node.id}:density`);
        const density = cachedDensity ? parseFloat(cachedDensity) : Math.random() * 0.9;
        
        heatmapPoints.push({
          locationId: node.id,
          name: node.name,
          lat: node.lat,
          lng: node.lng,
          density,
          count: Math.round(density * 500),
          floor: node.floor,
        });
      }
    }

    return heatmapPoints;
  }

  async getForecast(locationId: string, hoursAhead: number) {
    // If invalid parameter
    if (![1, 2, 4].includes(hoursAhead)) {
      hoursAhead = 1;
    }

    // Forecasting Engine logic:
    // 1. Fetch past metrics for this location
    const historicalMetrics = await this.prisma.crowdMetric.findMany({
      where: { locationId },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    let baseDensity = 0.3;
    if (historicalMetrics.length > 0) {
      const sum = historicalMetrics.reduce((acc, m) => acc + m.density, 0);
      baseDensity = sum / historicalMetrics.length;
    } else {
      // Mock seed for simulation
      baseDensity = Math.random() * 0.6 + 0.1;
    }

    // 2. Fetch events currently/soon starting in this area
    const scheduledEvent = await this.prisma.event.findFirst({
      where: {
        location: locationId,
        startTime: {
          lte: new Date(Date.now() + hoursAhead * 60 * 60 * 1000), // starts in N hours
        },
        endTime: {
          gt: new Date(),
        },
      },
    });

    let forecastDensity = baseDensity;

    if (scheduledEvent) {
      // Event increases density prediction significantly
      const timeDiffMs = scheduledEvent.startTime.getTime() - Date.now();
      const hoursUntil = timeDiffMs / (60 * 60 * 1000);
      
      if (hoursUntil <= 0) {
        // Event is currently running, maximum density
        forecastDensity = Math.min(0.95, baseDensity + 0.4);
      } else {
        // Event is starting soon, density ramp up
        const proximityFactor = 1 - (hoursUntil / hoursAhead);
        forecastDensity = Math.min(0.90, baseDensity + (0.35 * proximityFactor));
      }
    } else {
      // Night or break time, density declines
      const hour = new Date().getHours() + hoursAhead;
      if (hour < 8 || hour > 23) {
        forecastDensity = Math.max(0.05, baseDensity - 0.25);
      } else {
        // Normal random walks
        forecastDensity = Math.max(0.1, Math.min(0.85, baseDensity + (Math.random() * 0.2 - 0.1)));
      }
    }

    return {
      locationId,
      hoursAhead,
      forecastedDensity: parseFloat(forecastDensity.toFixed(2)),
      forecastedOccupancy: Math.round(forecastDensity * 100),
      timestamp: new Date(Date.now() + hoursAhead * 60 * 60 * 1000).toISOString(),
    };
  }

  // Seed method to continuously vary data in development mode
  async simulateLiveDensityUpdates() {
    const venue = await this.prisma.venue.findFirst();
    if (!venue) return;

    const mapData = venue.mapData as any;
    if (!mapData || !mapData.nodes) return;

    for (const node of mapData.nodes) {
      if (node.type === 'ROOM' || node.type === 'CORRIDOR') {
        const currentDensity = Math.random();
        
        // Cache in Redis
        await this.redisService.set(`crowd:${node.id}:density`, currentDensity.toString(), 1800);

        // Save in Postgres history
        await this.prisma.crowdMetric.create({
          data: {
            locationId: node.id,
            density: currentDensity,
          },
        });

        // Publish live update to WebSocket gateway
        await this.redisService.publish(
          'crowd_updates',
          JSON.stringify({ locationId: node.id, density: currentDensity, timestamp: new Date().toISOString() })
        );
      }
    }
  }

  private generateMockCrowdStats() {
    return [
      { locationId: 'hall_a', density: 0.75, occupancyPercentage: 75, status: 'WARNING' },
      { locationId: 'hall_b', density: 0.35, occupancyPercentage: 35, status: 'NORMAL' },
      { locationId: 'main_stage', density: 0.92, occupancyPercentage: 92, status: 'CRITICAL' },
      { locationId: 'food_court', density: 0.60, occupancyPercentage: 60, status: 'WARNING' },
      { locationId: 'vip_lounge', density: 0.20, occupancyPercentage: 20, status: 'NORMAL' },
    ];
  }

  private generateMockHeatmap(): HeatmapPoint[] {
    return [
      { locationId: 'hall_a', name: 'Hall A', lat: 37.7752, lng: -122.4196, density: 0.75, count: 375, floor: 1 },
      { locationId: 'hall_b', name: 'Hall B', lat: 37.7760, lng: -122.4205, density: 0.35, count: 175, floor: 1 },
      { locationId: 'main_stage', name: 'Main Stage', lat: 37.7745, lng: -122.4180, density: 0.92, count: 920, floor: 1 },
      { locationId: 'food_court', name: 'Food Court', lat: 37.7750, lng: -122.4190, density: 0.60, count: 300, floor: 1 },
      { locationId: 'vip_lounge', name: 'VIP Lounge', lat: 37.7755, lng: -122.4185, density: 0.20, count: 40, floor: 2 },
    ];
  }
}
