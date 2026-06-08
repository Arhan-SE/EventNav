import { Module } from '@nestjs/common';
import { FootstepsController } from './footsteps.controller';
import { FootstepsService } from './footsteps.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [FootstepsController],
  providers: [FootstepsService],
  exports: [FootstepsService],
})
export class FootstepsModule {}
