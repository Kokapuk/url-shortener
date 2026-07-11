import { Module } from '@nestjs/common';
import { Redis } from '@upstash/redis';

export const REDIS = Symbol('REDIS');

@Module({
  providers: [{ provide: REDIS, useFactory: () => Redis.fromEnv() }],
  exports: [REDIS],
})
export class RedisModule {}
