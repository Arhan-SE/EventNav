import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

export class ShareLocationDto {
  recipientId!: string;
  shareType!: '30M' | '1H' | '4H' | 'EVENT';
}

@Injectable()
export class FriendsService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async addFriendByEmail(userId: string, email: string) {
    const friend = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!friend) {
      throw new NotFoundException(`User with email ${email} not found`);
    }

    if (friend.id === userId) {
      throw new BadRequestException('You cannot add yourself as a friend');
    }

    // Check if already friends
    const existing = await this.prisma.friend.findUnique({
      where: {
        userId_friendId: {
          userId,
          friendId: friend.id,
        },
      },
    });
    if (existing) {
      throw new ConflictException('You are already friends with this user');
    }

    // Mutual friendship creation
    await this.prisma.$transaction([
      this.prisma.friend.create({
        data: { userId, friendId: friend.id },
      }),
      this.prisma.friend.create({
        data: { userId: friend.id, friendId: userId },
      }),
    ]);

    return {
      message: 'Friend added successfully',
      friend: {
        id: friend.id,
        name: friend.name,
        email: friend.email,
        avatar: friend.avatar,
      },
    };
  }

  async addFriendById(userId: string, friendId: string) {
    if (userId === friendId) {
      throw new BadRequestException('You cannot add yourself as a friend');
    }

    const friend = await this.prisma.user.findUnique({
      where: { id: friendId },
    });
    if (!friend) {
      throw new NotFoundException('Friend user not found');
    }

    const existing = await this.prisma.friend.findFirst({
      where: { userId, friendId },
    });
    if (existing) {
      return { message: 'Already friends', friend };
    }

    await this.prisma.$transaction([
      this.prisma.friend.create({ data: { userId, friendId } }),
      this.prisma.friend.create({ data: { userId: friendId, friendId: userId } }),
    ]);

    return { message: 'Friend added successfully', friend };
  }

  async getFriendsList(userId: string) {
    const friends = await this.prisma.friend.findMany({
      where: { userId },
      include: {
        friend: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            locationUpdatedAt: true,
          },
        },
      },
    });
    return friends.map(f => f.friend);
  }

  async shareLocation(senderId: string, dto: ShareLocationDto) {
    // Verify recipient is a friend
    const isFriend = await this.prisma.friend.findUnique({
      where: {
        userId_friendId: {
          userId: senderId,
          friendId: dto.recipientId,
        },
      },
    });
    if (!isFriend) {
      throw new BadRequestException('You can only share location with mutual friends');
    }

    // Calculate expiry
    let durationMs = 0;
    if (dto.shareType === '30M') {
      durationMs = 30 * 60 * 1000;
    } else if (dto.shareType === '1H') {
      durationMs = 60 * 60 * 1000;
    } else if (dto.shareType === '4H') {
      durationMs = 4 * 60 * 60 * 1000;
    } else if (dto.shareType === 'EVENT') {
      // Find ongoing or upcoming event in the next 1 hour, default to 8 hours duration
      const event = await this.prisma.event.findFirst({
        where: {
          startTime: {
            lte: new Date(Date.now() + 60 * 60 * 1000), // starting soon or already active
          },
          endTime: {
            gt: new Date(),
          },
        },
        orderBy: {
          endTime: 'desc',
        },
      });
      if (event) {
        durationMs = event.endTime.getTime() - Date.now();
      } else {
        durationMs = 8 * 60 * 60 * 1000; // 8 hours fallback
      }
    }

    const expiresAt = new Date(Date.now() + durationMs);

    // Disable existing active shares between these two to prevent duplicates
    await this.prisma.friendShare.updateMany({
      where: {
        senderId,
        recipientId: dto.recipientId,
        active: true,
      },
      data: {
        active: false,
      },
    });

    const share = await this.prisma.friendShare.create({
      data: {
        senderId,
        recipientId: dto.recipientId,
        shareType: dto.shareType,
        expiresAt,
      },
    });

    return share;
  }

  async getLiveFriends(userId: string) {
    // Find shares where the user is the recipient, share is active, and has not expired
    const activeShares = await this.prisma.friendShare.findMany({
      where: {
        recipientId: userId,
        active: true,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    const liveFriends = [];

    for (const share of activeShares) {
      const sender = share.sender;
      
      // Pull live coordinate from Redis cache
      const cachedLoc = await this.redisService.get(`user:${sender.id}:location`);
      let location = null;
      
      if (cachedLoc) {
        location = JSON.parse(cachedLoc);
      } else {
        // Fallback to database coordinates
        const dbUser = await this.prisma.user.findUnique({
          where: { id: sender.id },
          select: { locationLat: true, locationLng: true, locationUpdatedAt: true },
        });
        if (dbUser && dbUser.locationLat !== null && dbUser.locationLng !== null) {
          location = {
            lat: dbUser.locationLat,
            lng: dbUser.locationLng,
            timestamp: dbUser.locationUpdatedAt?.toISOString(),
          };
        }
      }

      if (location) {
        liveFriends.push({
          friendId: sender.id,
          name: sender.name,
          avatar: sender.avatar,
          lat: location.lat,
          lng: location.lng,
          timestamp: location.timestamp,
          expiresAt: share.expiresAt,
        });
      }
    }

    return liveFriends;
  }

  async revokeShare(senderId: string, recipientId: string) {
    await this.prisma.friendShare.updateMany({
      where: {
        senderId,
        recipientId,
        active: true,
      },
      data: {
        active: false,
      },
    });
    return { success: true };
  }

  async generateOnboardingToken(userId: string) {
    // Generate a temporary onboarding link/token valid for 24 hours
    const token = Buffer.from(JSON.stringify({ userId, timestamp: Date.now() })).toString('base64');
    return {
      token,
      qrUrl: `eventnav://add-friend?token=${token}`,
    };
  }

  async processOnboardingToken(userId: string, token: string) {
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf8'));
      const friendId = decoded.userId;

      if (decoded.timestamp < Date.now() - 24 * 60 * 60 * 1000) {
        throw new BadRequestException('QR code onboarding token has expired');
      }

      return this.addFriendById(userId, friendId);
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      throw new BadRequestException('Invalid QR onboarding token');
    }
  }

  // ─── Friend Requests ────────────────────────────────────────────────────────

  async sendFriendRequest(requesterId: string, recipientEmail: string) {
    const recipient = await this.prisma.user.findUnique({ where: { email: recipientEmail } });
    if (!recipient) throw new NotFoundException('User not found');
    if (recipient.id === requesterId) throw new BadRequestException('Cannot send request to yourself');

    const alreadyFriends = await this.prisma.friend.findFirst({
      where: { userId: requesterId, friendId: recipient.id },
    });
    if (alreadyFriends) throw new ConflictException('Already friends');

    const existing = await this.prisma.friendRequest.findUnique({
      where: { requesterId_recipientId: { requesterId, recipientId: recipient.id } },
    });
    if (existing) throw new ConflictException('Friend request already sent');

    return this.prisma.friendRequest.create({
      data: { requesterId, recipientId: recipient.id },
      include: {
        requester: { select: { id: true, name: true, avatar: true, email: true } },
      },
    });
  }

  async getPendingRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: { recipientId: userId, status: 'PENDING' },
      include: {
        requester: { select: { id: true, name: true, avatar: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentRequests(userId: string) {
    return this.prisma.friendRequest.findMany({
      where: { requesterId: userId, status: 'PENDING' },
      include: {
        recipient: { select: { id: true, name: true, avatar: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async respondToRequest(requestId: string, userId: string, accept: boolean) {
    const request = await this.prisma.friendRequest.findUnique({ where: { id: requestId } });
    if (!request || request.recipientId !== userId) {
      throw new NotFoundException('Friend request not found');
    }
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Request already handled');
    }

    if (accept) {
      await this.prisma.$transaction([
        this.prisma.friendRequest.update({
          where: { id: requestId },
          data: { status: 'ACCEPTED' },
        }),
        this.prisma.friend.create({ data: { userId: request.requesterId, friendId: userId } }),
        this.prisma.friend.create({ data: { userId, friendId: request.requesterId } }),
      ]);
      return { accepted: true };
    } else {
      await this.prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: 'DECLINED' },
      });
      return { accepted: false };
    }
  }

  async removeFriend(userId: string, friendId: string) {
    await this.prisma.friend.deleteMany({
      where: {
        OR: [
          { userId, friendId },
          { userId: friendId, friendId: userId },
        ],
      },
    });
    return { success: true };
  }
}
