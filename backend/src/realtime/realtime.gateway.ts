import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../redis/redis.service';
import { PrismaService } from '../prisma/prisma.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(RealtimeGateway.name);
  private activeConnections = new Map<string, string[]>();

  constructor(
    private jwtService: JwtService,
    private redisService: RedisService,
    private prisma: PrismaService,
  ) {
    setTimeout(() => this.subscribeToRedisChannels(), 1000);
  }

  private subscribeToRedisChannels() {
    this.redisService.subscribe('location_updates', (msg) => {
      const { senderId, lat, lng, timestamp } = JSON.parse(msg);
      this.broadcastLocationToRecipients(senderId, lat, lng, timestamp);
    });

    this.redisService.subscribe('crowd_updates', (msg) => {
      this.server.to('crowd_alerts').emit('crowd_density_changed', JSON.parse(msg));
    });

    this.redisService.subscribe('notification_updates', (msg) => {
      const { userId, notification } = JSON.parse(msg);
      this.sendToUser(userId, 'notification', notification);
    });
  }

  async handleConnection(client: Socket) {
    try {
      const raw = client.handshake.headers.authorization || client.handshake.query.token;
      if (!raw) { client.disconnect(); return; }

      const token = typeof raw === 'string' && raw.startsWith('Bearer ')
        ? raw.split(' ')[1]
        : raw as string;

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET || 'eventnav_jwt_secret_key_change_in_production_12345!',
      });

      client.data.user = { id: payload.sub, email: payload.email, role: payload.role };
      const userId = payload.sub;

      const existing = this.activeConnections.get(userId) ?? [];
      this.activeConnections.set(userId, [...existing, client.id]);
      await client.join(`user:${userId}`);

      this.logger.log(`Connected: ${client.id} (${userId})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.user?.id;
    if (!userId) return;
    const updated = (this.activeConnections.get(userId) ?? []).filter(id => id !== client.id);
    if (updated.length === 0) this.activeConnections.delete(userId);
    else this.activeConnections.set(userId, updated);
  }

  // ─── GPS Location Update ──────────────────────────────────────────────────

  @SubscribeMessage('update_location')
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { lat: number; lng: number; accuracy?: number; eventId?: string },
  ) {
    const user = client.data.user;
    if (!user) return { status: 'unauthorized' };

    const timestamp = new Date().toISOString();

    // Cache in Redis (5 min TTL)
    await this.redisService.set(
      `user:${user.id}:location`,
      JSON.stringify({ lat: payload.lat, lng: payload.lng, timestamp }),
      300,
    );

    // Persist to DB (fire-and-forget)
    this.prisma.locationHistory.create({
      data: {
        userId: user.id,
        lat: payload.lat,
        lng: payload.lng,
        accuracy: payload.accuracy,
        eventId: payload.eventId,
      },
    }).catch(() => {});

    this.prisma.user.update({
      where: { id: user.id },
      data: { locationLat: payload.lat, locationLng: payload.lng, locationUpdatedAt: new Date() },
    }).catch(() => {});

    // Update heatmap cell counter in Redis
    const cellKey = this.heatmapCellKey(payload.lat, payload.lng);
    this.redisService.client.incr(`heatmap:cell:${cellKey}`).catch(() => {});
    this.redisService.client.expire(`heatmap:cell:${cellKey}`, 3600).catch(() => {});

    // Publish for cross-instance broadcast to friends
    await this.redisService.publish(
      'location_updates',
      JSON.stringify({ senderId: user.id, lat: payload.lat, lng: payload.lng, timestamp }),
    );

    return { status: 'ok', timestamp };
  }

  // ─── Step Count Sync ──────────────────────────────────────────────────────

  @SubscribeMessage('sync_steps')
  async handleStepSync(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { steps: number; distanceM: number; sessionId?: string },
  ) {
    const user = client.data.user;
    if (!user) return { status: 'unauthorized' };

    // Update user totals in DB (fire-and-forget)
    this.prisma.user.update({
      where: { id: user.id },
      data: {
        stepCount: { increment: payload.steps },
        distanceWalkedM: { increment: payload.distanceM },
      },
    }).catch(() => {});

    return { status: 'ok' };
  }

  // ─── Crowd Alerts Subscription ────────────────────────────────────────────

  @SubscribeMessage('subscribe_crowd_alerts')
  async handleSubscribeCrowd(@ConnectedSocket() client: Socket) {
    await client.join('crowd_alerts');
    return { status: 'subscribed' };
  }

  // ─── Navigation Room ──────────────────────────────────────────────────────

  @SubscribeMessage('join_navigation')
  async handleJoinNavigation(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { venueId: string },
  ) {
    await client.join(`venue:${payload.venueId}:navigation`);
    return { status: 'joined' };
  }

  // ─── Private Helpers ──────────────────────────────────────────────────────

  private async broadcastLocationToRecipients(
    senderId: string,
    lat: number,
    lng: number,
    timestamp: string,
  ) {
    const activeShares = await this.prisma.friendShare.findMany({
      where: { senderId, active: true, expiresAt: { gt: new Date() } },
      select: { recipientId: true },
    });
    for (const share of activeShares) {
      this.sendToUser(share.recipientId, 'friend_location_update', {
        friendId: senderId, lat, lng, timestamp,
      });
    }
  }

  sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  async sendNotification(userId: string, notification: any) {
    const created = await this.prisma.notification.create({
      data: {
        userId,
        title: notification.title,
        message: notification.message,
        type: notification.type ?? 'info',
      },
    });

    await this.redisService.publish(
      'notification_updates',
      JSON.stringify({ userId, notification: { ...created } }),
    );
  }

  private heatmapCellKey(lat: number, lng: number): string {
    const GRID = 0.0001;
    return `${Math.round(lat / GRID)}_${Math.round(lng / GRID)}`;
  }
}
