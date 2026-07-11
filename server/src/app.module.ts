import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from './auth/auth.module';
import { LinksModule } from './links/links.module';
import { LoggerMiddleware } from './utils/logger.middleware';
import { VisitsModule } from './visits/visits.module';
import { TelegramModule } from './telegram/telegram.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot({ maxListeners: 5, verboseMemoryLeak: true }),
    AuthModule,
    LinksModule,
    VisitsModule,
    TelegramModule,
    RedisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
