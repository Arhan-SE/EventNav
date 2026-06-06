import { Controller, Post, Body, Get, Query, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { NavigationService, RouteRequestDto } from './navigation.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('navigation')
export class NavigationController {
  constructor(private navigationService: NavigationService) {}

  @Post('route')
  @HttpCode(HttpStatus.OK)
  async calculateRoute(@Body() dto: RouteRequestDto): Promise<any> {
    return this.navigationService.calculateRoute(dto);
  }

  @Post('recalculate')
  @HttpCode(HttpStatus.OK)
  async recalculate(@Body() dto: RouteRequestDto): Promise<any> {
    // Recalculates route instantly, reflecting any shifts in real-time Redis crowd weights.
    return this.navigationService.calculateRoute(dto);
  }

  @Get('emergency')
  async getEmergencyExit(
    @Query('venueId') venueId: string,
    @Query('currentLocId') currentLocId: string,
    @Query('accessibleOnly') accessibleOnly?: string,
  ) {
    return this.navigationService.getEmergencyExitRoute(
      venueId,
      currentLocId,
      accessibleOnly === 'true'
    );
  }
}
