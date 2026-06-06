import { Controller, Get, Post, Body, UseGuards, Request, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { FriendsService, ShareLocationDto } from './friends.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('friends')
export class FriendsController {
  constructor(private friendsService: FriendsService) {}

  @Get()
  async getFriends(@Request() req: any) {
    return this.friendsService.getFriendsList(req.user.id);
  }

  @Post('add')
  @HttpCode(HttpStatus.OK)
  async addFriend(@Request() req: any, @Body('email') email: string) {
    return this.friendsService.addFriendByEmail(req.user.id, email);
  }

  @Post('share')
  @HttpCode(HttpStatus.CREATED)
  async shareLocation(@Request() req: any, @Body() dto: ShareLocationDto) {
    return this.friendsService.shareLocation(req.user.id, dto);
  }

  @Get('live')
  async getLiveFriends(@Request() req: any) {
    return this.friendsService.getLiveFriends(req.user.id);
  }

  @Post('revoke')
  @HttpCode(HttpStatus.OK)
  async revokeShare(@Request() req: any, @Body('recipientId') recipientId: string) {
    return this.friendsService.revokeShare(req.user.id, recipientId);
  }

  @Get('qr-token')
  async getQrToken(@Request() req: any) {
    return this.friendsService.generateOnboardingToken(req.user.id);
  }

  @Post('qr-scan')
  @HttpCode(HttpStatus.OK)
  async scanQrToken(@Request() req: any, @Body('token') token: string) {
    return this.friendsService.processOnboardingToken(req.user.id, token);
  }
}
