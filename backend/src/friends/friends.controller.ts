import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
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

  @Delete(':friendId')
  async removeFriend(@Request() req: any, @Param('friendId') friendId: string) {
    return this.friendsService.removeFriend(req.user.id, friendId);
  }

  // ─── Friend Requests ────────────────────────────────────────────────────────

  @Post('requests')
  @HttpCode(HttpStatus.CREATED)
  async sendRequest(@Request() req: any, @Body('email') email: string) {
    return this.friendsService.sendFriendRequest(req.user.id, email);
  }

  @Get('requests/pending')
  async getPendingRequests(@Request() req: any) {
    return this.friendsService.getPendingRequests(req.user.id);
  }

  @Get('requests/sent')
  async getSentRequests(@Request() req: any) {
    return this.friendsService.getSentRequests(req.user.id);
  }

  @Post('requests/:id/accept')
  @HttpCode(HttpStatus.OK)
  async acceptRequest(@Request() req: any, @Param('id') id: string) {
    return this.friendsService.respondToRequest(id, req.user.id, true);
  }

  @Post('requests/:id/decline')
  @HttpCode(HttpStatus.OK)
  async declineRequest(@Request() req: any, @Param('id') id: string) {
    return this.friendsService.respondToRequest(id, req.user.id, false);
  }

  // ─── Location Sharing ───────────────────────────────────────────────────────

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

  // ─── QR Code ────────────────────────────────────────────────────────────────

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
