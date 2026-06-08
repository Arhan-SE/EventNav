import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FootstepsService {
  private readonly logger = new Logger(FootstepsService.name);

  constructor(private prisma: PrismaService) {}

  async startSession(userId: string, eventId?: string): Promise<string> {
    const session = await this.prisma.footstepSession.create({
      data: { userId, eventId },
    });
    return session.id;
  }

  async updateSession(sessionId: string, steps: number, distanceM: number) {
    await this.prisma.footstepSession.update({
      where: { id: sessionId },
      data: { steps, distanceM },
    });
  }

  async endSession(sessionId: string, steps: number, distanceM: number) {
    const session = await this.prisma.footstepSession.update({
      where: { id: sessionId },
      data: { steps, distanceM, endedAt: new Date() },
    });

    // Roll up totals into user profile
    await this.prisma.user.update({
      where: { id: session.userId },
      data: {
        stepCount: { increment: steps },
        distanceWalkedM: { increment: distanceM },
      },
    });

    return session;
  }

  async getUserStats(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { stepCount: true, distanceWalkedM: true, eventsAttended: true },
    });

    const sessions = await this.prisma.footstepSession.findMany({
      where: { userId, endedAt: { not: null } },
      orderBy: { startedAt: 'desc' },
      take: 10,
      select: { steps: true, distanceM: true, startedAt: true, endedAt: true, eventId: true },
    });

    return {
      totalSteps: user?.stepCount ?? 0,
      totalDistanceM: user?.distanceWalkedM ?? 0,
      totalDistanceKm: ((user?.distanceWalkedM ?? 0) / 1000).toFixed(2),
      eventsAttended: user?.eventsAttended ?? 0,
      recentSessions: sessions,
    };
  }

  async getLeaderboard(limit = 10) {
    return this.prisma.user.findMany({
      orderBy: { stepCount: 'desc' },
      take: limit,
      select: { id: true, name: true, avatar: true, stepCount: true, distanceWalkedM: true },
    });
  }
}
