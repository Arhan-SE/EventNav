import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { AuthModule } from './auth/auth.module';
import { RealtimeModule } from './realtime/realtime.module';
import { EventsModule } from './events/events.module';
import { NavigationModule } from './navigation/navigation.module';
import { FriendsModule } from './friends/friends.module';
import { StatisticsModule } from './statistics/statistics.module';
import { AssistantModule } from './assistant/assistant.module';
import { AchievementsModule } from './achievements/achievements.module';
import { AdminModule } from './admin/admin.module';
import { GpsModule } from './gps/gps.module';
import { FootstepsModule } from './footsteps/footsteps.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    AuthModule,
    RealtimeModule,
    EventsModule,
    NavigationModule,
    FriendsModule,
    StatisticsModule,
    AssistantModule,
    AchievementsModule,
    AdminModule,
    GpsModule,
    FootstepsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
