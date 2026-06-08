import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminTokenGuard } from './admin-auth.guard';

@Module({
  controllers: [AdminController],
  providers: [AdminService, AdminTokenGuard],
  exports: [AdminService],
})
export class AdminModule {}
