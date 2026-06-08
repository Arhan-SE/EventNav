import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminTokenGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Accept token from X-Admin-Token header or Authorization header
    const headerToken =
      request.headers['x-admin-token'] ||
      (request.headers.authorization?.startsWith('AdminToken ')
        ? request.headers.authorization.split(' ')[1]
        : null);

    if (!headerToken) throw new UnauthorizedException('Admin token required');

    const stored = await this.prisma.adminToken.findUnique({
      where: { token: headerToken },
    });

    if (!stored || !stored.active) {
      throw new UnauthorizedException('Invalid admin token');
    }

    if (stored.expiresAt && stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Admin token has expired');
    }

    request.adminToken = stored;
    return true;
  }
}
