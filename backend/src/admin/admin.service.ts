import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ─── Admin Tokens ──────────────────────────────────────────────────────────

  async createAdminToken(label: string, createdBy: string, expiresInDays?: number) {
    const token = `adm_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    return this.prisma.adminToken.create({
      data: { label, token, createdBy, expiresAt: expiresAt ?? undefined },
    });
  }

  async listAdminTokens() {
    return this.prisma.adminToken.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async revokeAdminToken(id: string) {
    return this.prisma.adminToken.update({ where: { id }, data: { active: false } });
  }

  // ─── Users ─────────────────────────────────────────────────────────────────

  async listUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true, email: true, name: true, avatar: true, role: true,
          stepCount: true, eventsAttended: true, distanceWalkedM: true,
          createdAt: true, locationUpdatedAt: true,
          _count: { select: { friends: true, achievements: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);
    return { users, total, page, limit };
  }

  async updateUserRole(userId: string, role: 'USER' | 'ORGANIZER' | 'ADMIN') {
    return this.prisma.user.update({
      where: { id: userId },
      data: { role: role as any },
      select: { id: true, email: true, name: true, role: true },
    });
  }

  async deleteUser(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    return { success: true };
  }

  // ─── Venues ─────────────────────────────────────────────────────────────────

  async listVenues() {
    return this.prisma.venue.findMany({
      include: { _count: { select: { events: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createVenue(dto: {
    name: string;
    mapData: any;
    mapboxStyleId?: string;
    lat?: number;
    lng?: number;
  }) {
    return this.prisma.venue.create({ data: dto });
  }

  async updateVenue(id: string, dto: {
    name?: string;
    mapData?: any;
    mapboxStyleId?: string;
    lat?: number;
    lng?: number;
  }) {
    return this.prisma.venue.update({ where: { id }, data: dto });
  }

  async deleteVenue(id: string) {
    await this.prisma.venue.delete({ where: { id } });
    return { success: true };
  }

  // ─── Events ─────────────────────────────────────────────────────────────────

  async listEvents(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        skip,
        take: limit,
        include: {
          venue: { select: { name: true } },
          _count: { select: { attendees: true } },
        },
        orderBy: { startTime: 'desc' },
      }),
      this.prisma.event.count(),
    ]);
    return { events, total, page, limit };
  }

  async createEvent(dto: {
    title: string;
    description: string;
    location: string;
    startTime: string;
    endTime: string;
    venueId: string;
    imageUrl?: string;
    maxAttendees?: number;
  }) {
    return this.prisma.event.create({
      data: {
        ...dto,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
      },
    });
  }

  async updateEvent(id: string, dto: Partial<{
    title: string;
    description: string;
    location: string;
    startTime: string;
    endTime: string;
    imageUrl: string;
    maxAttendees: number;
  }>) {
    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
        endTime: dto.endTime ? new Date(dto.endTime) : undefined,
      },
    });
  }

  async deleteEvent(id: string) {
    await this.prisma.event.delete({ where: { id } });
    return { success: true };
  }

  // ─── Dashboard Stats ────────────────────────────────────────────────────────

  async getDashboardStats() {
    const [
      totalUsers,
      totalEvents,
      totalVenues,
      activeShares,
      recentLocations,
      topStepper,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.event.count(),
      this.prisma.venue.count(),
      this.prisma.friendShare.count({ where: { active: true, expiresAt: { gt: new Date() } } }),
      this.prisma.locationHistory.count({
        where: { timestamp: { gt: new Date(Date.now() - 30 * 60 * 1000) } },
      }),
      this.prisma.user.findFirst({
        orderBy: { stepCount: 'desc' },
        select: { name: true, stepCount: true },
      }),
    ]);

    return {
      totalUsers,
      totalEvents,
      totalVenues,
      activeLocationShares: activeShares,
      activeUsersLast30min: recentLocations,
      topStepper,
    };
  }

  // ─── Heatmap Config ─────────────────────────────────────────────────────────

  async getRecentHeatmapData(venueId?: string, minutes = 60) {
    const since = new Date(Date.now() - minutes * 60 * 1000);
    const points = await this.prisma.locationHistory.findMany({
      where: {
        timestamp: { gt: since },
        ...(venueId ? {} : {}),
      },
      select: { lat: true, lng: true, timestamp: true },
      take: 2000,
    });
    return points;
  }
}
