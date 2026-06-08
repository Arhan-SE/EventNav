import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GpsService } from './gps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('gps')
export class GpsController {
  constructor(private gpsService: GpsService) {}

  @Post('location')
  @HttpCode(HttpStatus.OK)
  async recordLocation(
    @Request() req: any,
    @Body() body: { lat: number; lng: number; accuracy?: number; eventId?: string },
  ) {
    await this.gpsService.recordLocation(req.user.id, body, body.eventId);
    return { success: true };
  }

  @Get('heatmap')
  async getHeatmap(
    @Query('swLat') swLat: string,
    @Query('swLng') swLng: string,
    @Query('neLat') neLat: string,
    @Query('neLng') neLng: string,
  ) {
    return this.gpsService.getLiveHeatmap(
      parseFloat(swLat),
      parseFloat(swLng),
      parseFloat(neLat),
      parseFloat(neLng),
    );
  }

  @Get('zone')
  async getZoneDensity(@Query('locationId') locationId: string) {
    const density = await this.gpsService.getZoneDensity(locationId);
    return { locationId, density };
  }
}
