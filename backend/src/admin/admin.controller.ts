import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminTokenGuard } from './admin-auth.guard';

@UseGuards(AdminTokenGuard)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ─── Dashboard ─────────────────────────────────────────────────────────────

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  // ─── Admin Tokens ──────────────────────────────────────────────────────────

  @Get('tokens')
  async listTokens() {
    return this.adminService.listAdminTokens();
  }

  @Post('tokens')
  @HttpCode(HttpStatus.CREATED)
  async createToken(
    @Body() body: { label: string; expiresInDays?: number },
    @Request() req: any,
  ) {
    return this.adminService.createAdminToken(
      body.label,
      req.adminToken?.createdBy || 'system',
      body.expiresInDays,
    );
  }

  @Delete('tokens/:id')
  async revokeToken(@Param('id') id: string) {
    return this.adminService.revokeAdminToken(id);
  }

  // ─── Users ─────────────────────────────────────────────────────────────────

  @Get('users')
  async listUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listUsers(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Put('users/:id/role')
  async updateRole(
    @Param('id') id: string,
    @Body('role') role: 'USER' | 'ORGANIZER' | 'ADMIN',
  ) {
    return this.adminService.updateUserRole(id, role);
  }

  @Delete('users/:id')
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  // ─── Venues ────────────────────────────────────────────────────────────────

  @Get('venues')
  async listVenues() {
    return this.adminService.listVenues();
  }

  @Post('venues')
  @HttpCode(HttpStatus.CREATED)
  async createVenue(@Body() body: any) {
    return this.adminService.createVenue(body);
  }

  @Put('venues/:id')
  async updateVenue(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateVenue(id, body);
  }

  @Delete('venues/:id')
  async deleteVenue(@Param('id') id: string) {
    return this.adminService.deleteVenue(id);
  }

  // ─── Events ────────────────────────────────────────────────────────────────

  @Get('events')
  async listEvents(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listEvents(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Post('events')
  @HttpCode(HttpStatus.CREATED)
  async createEvent(@Body() body: any) {
    return this.adminService.createEvent(body);
  }

  @Put('events/:id')
  async updateEvent(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateEvent(id, body);
  }

  @Delete('events/:id')
  async deleteEvent(@Param('id') id: string) {
    return this.adminService.deleteEvent(id);
  }

  // ─── Heatmap Data ──────────────────────────────────────────────────────────

  @Get('heatmap')
  async getHeatmapData(
    @Query('venueId') venueId?: string,
    @Query('minutes') minutes?: string,
  ) {
    return this.adminService.getRecentHeatmapData(
      venueId,
      minutes ? parseInt(minutes) : 60,
    );
  }
}
