import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FootstepsService } from './footsteps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('footsteps')
export class FootstepsController {
  constructor(private footstepsService: FootstepsService) {}

  @Post('sessions')
  @HttpCode(HttpStatus.CREATED)
  async startSession(@Request() req: any, @Body('eventId') eventId?: string) {
    const sessionId = await this.footstepsService.startSession(req.user.id, eventId);
    return { sessionId };
  }

  @Patch('sessions/:id')
  async updateSession(
    @Param('id') id: string,
    @Body() body: { steps: number; distanceM: number },
  ) {
    await this.footstepsService.updateSession(id, body.steps, body.distanceM);
    return { success: true };
  }

  @Post('sessions/:id/end')
  @HttpCode(HttpStatus.OK)
  async endSession(
    @Param('id') id: string,
    @Body() body: { steps: number; distanceM: number },
  ) {
    return this.footstepsService.endSession(id, body.steps, body.distanceM);
  }

  @Get('stats')
  async getMyStats(@Request() req: any) {
    return this.footstepsService.getUserStats(req.user.id);
  }

  @Get('leaderboard')
  async getLeaderboard() {
    return this.footstepsService.getLeaderboard();
  }
}
