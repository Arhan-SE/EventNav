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
import { Logger, UseFilters } from '@nestjs/common';

interface LocationUpdatePayload {
  lat: number;
  lng: number;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly logger = new Logger(RealtimeGateway.name);

  // Keep track of connected users and their socket IDs: userId -> socketId[]
  private activeConnections = new Map<string, string[]>();

  constructor(
    private jwtService: JwtService,
    private redisService: RedisService,
    private prisma: PrismaService,
  ) {
    // Listen to Redis Pub/Sub channel for cross-instance coordination
    setTimeout(() => {
      this.subscribeToRedisChannels();
    }, 1000);
  }

  private subscribeToRedisChannels() {
    this.redisService.subscribe('location_updates', (message) => {
      const { senderId, lat, lng, timestamp } = JSON.parse(message);
      this.broadcastLocationToRecipients(senderId, lat, lng, timestamp);
    });

    this.redisService.subscribe('crowd_updates', (message) => {
      const data = JSON.parse(message);
      this.server.to('crowd_alerts').emit('crowd_density_changed', data);
    });

    this.redisService.subscribe('notification_updates', (message) => {
      const { userId, notification } = JSON.parse(message);
      this.sendToUser(userId, 'notification', notification);
    });
  }

  async handleConnection(client: Socket) {
    try {
      const authHeader = client.handshake.headers.authorization || client.handshake.query.token;
      if (!authHeader) {
        client.disconnect();
        return;
      }

      const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ') 
        ? authHeader.split(' ')[1] 
        : authHeader as string;

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET || 'eventnav_jwt_secret_key_change_in_production_12345!',
      });

      // Attach user information to socket data
      client.data.user = { id: payload.sub, email: payload.email, role: payload.role };

      const userId = payload.sub;
      const existing = this.activeConnections.get(userId) || [];
      existing.push(client.id);
      this.activeConnections.set(userId, existing);

      // Join personal room for targeted events
      await client.join(`user:${userId}`);
      
      this.logger.log(`Client connected: ${client.id} (User: ${userId})`);
    } catch (error) {
      this.logger.warn(`Connection authentication failed for client ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const user = client.data.user;
    if (user) {
      const userId = user.id;
      const connections = this.activeConnections.get(userId) || [];
      const updated = connections.filter((id) => id !== client.id);
      if (updated.length === 0) {
        this.activeConnections.delete(userId);
      } else {
        this.activeConnections.set(userId, updated);
      }
      this.logger.log(`Client disconnected: ${client.id} (User: ${userId})`);
    }
  }

  @SubscribeMessage('update_location')
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: LocationUpdatePayload,
  ) {
    const user = client.data.user;
    if (!user) return { status: 'unauthorized' };

    const userId = user.id;
    const timestamp = new Date().toISOString();

    // Cache the location in Redis for quick access (Friend Radar query)
    const locationKey = `user:${userId}:location`;
    await this.redisService.set(
      locationKey,
      JSON.stringify({ lat: payload.lat, lng: payload.lng, timestamp }),
      300 // expire in 5 minutes if no update
    );

    // Save in DB asynchronously
    this.prisma.user.update({
      where: { id: userId },
      data: {
        locationLat: payload.lat,
        locationLng: payload.lng,
        locationUpdatedAt: new Date(timestamp),
      },
    }).catch(err => this.logger.error(`Failed to save location to DB for user ${userId}`, err));

    // Publish to Redis channel so all running NestJS node instances get the update
    await this.redisService.publish(
      'location_updates',
      JSON.stringify({ senderId: userId, lat: payload.lat, lng: payload.lng, timestamp })
    );

    return { status: 'success', timestamp };
  }

  @SubscribeMessage('subscribe_crowd_alerts')
  async handleSubscribeCrowd(@ConnectedSocket() client: Socket) {
    await client.join('crowd_alerts');
    return { status: 'subscribed' };
  }

  private async broadcastLocationToRecipients(senderId: string, lat: number, lng: number, timestamp: string) {
    // Query active shares for this sender in PostgreSQL (or Redis if cached)
    const activeShares = await this.prisma.friendShare.findMany({
      where: {
        senderId,
        active: true,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        recipientId: true,
      },
    });

    for (const share of activeShares) {
      const recipientId = share.recipientId;
      this.sendToUser(recipientId, 'friend_location_update', {
        friendId: senderId,
        lat,
        lng,
        timestamp,
      });
    }
  }

  private sendToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  // Helper method accessible from REST controllers to push notifications/alerts
  async sendNotification(userId: string, notification: any) {
    // Store in DB
    const createdNotification = await this.prisma.notification.create({
      data: {
        userId,
        title: notification.title,
        message: notification.message,
      },
    });

    // Publish to Redis
    await this.redisService.publish(
      'notification_updates',
      JSON.stringify({
        userId,
        notification: {
          id: createdNotification.id,
          title: createdNotification.title,
          message: createdNotification.message,
          read: createdNotification.read,
          createdAt: createdNotification.createdAt,
        },
      })
    );
  }
}
