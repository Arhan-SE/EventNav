import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { AchievementCategory } from '@prisma/client';

const ACHIEVEMENT_DEFINITIONS = [
  { key: 'first_steps', title: 'First Steps', description: 'Complete your first navigation', icon: '🗺️', category: AchievementCategory.NAVIGATION, threshold: 1 },
  { key: 'navigator', title: 'Navigator', description: 'Complete 10 indoor navigations', icon: '🧭', category: AchievementCategory.NAVIGATION, threshold: 10 },
  { key: 'pathfinder', title: 'Pathfinder', description: 'Navigate 50 routes', icon: '🔍', category: AchievementCategory.NAVIGATION, threshold: 50 },
  { key: 'social_butterfly', title: 'Social Butterfly', description: 'Add your first friend', icon: '🦋', category: AchievementCategory.SOCIAL, threshold: 1 },
  { key: 'squad_goals', title: 'Squad Goals', description: 'Have 5 friends at the event', icon: '👥', category: AchievementCategory.SOCIAL, threshold: 5 },
  { key: 'explorer', title: 'Explorer', description: 'Visit all venue halls', icon: '🏛️', category: AchievementCategory.EXPLORER, threshold: 7 },
  { key: 'event_hopper', title: 'Event Hopper', description: 'Attend 3 events', icon: '🎪', category: AchievementCategory.EXPLORER, threshold: 3 },
  { key: 'safety_first', title: 'Safety First', description: 'Check emergency exits on arrival', icon: '🚨', category: AchievementCategory.SAFETY, threshold: 1 },
  { key: 'step_starter', title: 'Step Starter', description: 'Walk 1,000 steps at an event', icon: '👟', category: AchievementCategory.FITNESS, threshold: 1000 },
  { key: 'marathon_mover', title: 'Marathon Mover', description: 'Walk 10,000 steps at an event', icon: '🏃', category: AchievementCategory.FITNESS, threshold: 10000 },
  { key: 'distance_champ', title: 'Distance Champ', description: 'Walk 5km at events', icon: '🥇', category: AchievementCategory.FITNESS, threshold: 5000 },
];

@Injectable()
export class AchievementsService {
  private readonly logger = new Logger(AchievementsService.name);

  constructor(
    private prisma: PrismaService,
    private realtime: RealtimeGateway,
  ) {}

  async seedAchievements() {
    for (const def of ACHIEVEMENT_DEFINITIONS) {
      await this.prisma.achievement.upsert({
        where: { key: def.key },
        update: {},
        create: def,
      });
    }
  }

  async getUserAchievements(userId: string) {
    const all = await this.prisma.achievement.findMany({ orderBy: { category: 'asc' } });
    const earned = await this.prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
    });

    const earnedMap = new Map(earned.map(ua => [ua.achievementId, ua]));

    return all.map(a => ({
      ...a,
      earned: earnedMap.has(a.id),
      progress: earnedMap.get(a.id)?.progress ?? 0,
      earnedAt: earnedMap.get(a.id)?.earnedAt ?? null,
    }));
  }

  async checkAndAward(userId: string, trigger: 'steps' | 'navigation' | 'friend' | 'event' | 'emergency') {
    try {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) return;

      const candidates: string[] = [];

      if (trigger === 'steps') {
        if (user.stepCount >= 1000) candidates.push('step_starter');
        if (user.stepCount >= 10000) candidates.push('marathon_mover');
        if (user.distanceWalkedM >= 5000) candidates.push('distance_champ');
      }

      if (trigger === 'navigation') {
        const navCount = await this.countNavigations(userId);
        if (navCount >= 1) candidates.push('first_steps');
        if (navCount >= 10) candidates.push('navigator');
        if (navCount >= 50) candidates.push('pathfinder');
      }

      if (trigger === 'friend') {
        const friendCount = await this.prisma.friend.count({ where: { userId } });
        if (friendCount >= 1) candidates.push('social_butterfly');
        if (friendCount >= 5) candidates.push('squad_goals');
      }

      if (trigger === 'event') {
        const eventCount = await this.prisma.eventAttendee.count({ where: { userId } });
        if (eventCount >= 1) candidates.push('explorer');
        if (eventCount >= 3) candidates.push('event_hopper');
      }

      if (trigger === 'emergency') {
        candidates.push('safety_first');
      }

      for (const key of candidates) {
        await this.awardIfNew(userId, key);
      }
    } catch (err) {
      this.logger.error(`checkAndAward failed for user ${userId}`, err);
    }
  }

  private async awardIfNew(userId: string, key: string) {
    const achievement = await this.prisma.achievement.findUnique({ where: { key } });
    if (!achievement) return;

    const existing = await this.prisma.userAchievement.findUnique({
      where: { userId_achievementId: { userId, achievementId: achievement.id } },
    });
    if (existing) return;

    await this.prisma.userAchievement.create({
      data: { userId, achievementId: achievement.id, progress: achievement.threshold },
    });

    // Notify in real-time
    await this.realtime.sendNotification(userId, {
      title: `Achievement Unlocked: ${achievement.title}`,
      message: achievement.description,
      type: 'achievement',
    });
  }

  private async countNavigations(userId: string): Promise<number> {
    const sessions = await this.prisma.footstepSession.count({ where: { userId } });
    return sessions;
  }
}
