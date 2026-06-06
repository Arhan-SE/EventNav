import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('statistics')
export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}

  @Get('crowds')
  async getCrowdStats() {
    return this.statisticsService.getCrowdStats();
  }

  @Get('heatmap')
  async getHeatmap(): Promise<any> {
    return this.statisticsService.getHeatmap();
  }

  @Get('forecast/:locationId')
  async getForecast(
    @Param('locationId') locationId: string,
    @Query('hours') hours?: string,
  ) {
    const hoursAhead = hours ? parseInt(hours, 10) : 1;
    return this.statisticsService.getForecast(locationId, hoursAhead);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.ORGANIZER)
  @Post('simulate')
  async triggerSimulation() {
    await this.statisticsService.simulateLiveDensityUpdates();
    return { status: 'Simulation triggered successfully' };
  }
}
