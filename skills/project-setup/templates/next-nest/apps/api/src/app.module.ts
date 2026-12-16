import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { contractProviders } from './common/contracts.providers.js';
import { ENV, type Env } from './config/env.js';
import { EnvModule } from './config/env.module.js';
import { loggerParams } from './config/logger.js';
import { DatabaseModule } from './db/database.module.js';
import { HealthModule } from './health/health.module.js';
import { RedisModule } from './redis/redis.module.js';

/** Límite por IP para todos los endpoints (salvo los marcados con @SkipThrottle). */
export const RATE_LIMIT = { ttl: 60_000, limit: 100 };

@Module({
  imports: [
    EnvModule,
    LoggerModule.forRootAsync({ inject: [ENV], useFactory: (env: Env) => loggerParams(env) }),
    ThrottlerModule.forRoot([RATE_LIMIT]),
    DatabaseModule,
    RedisModule,
    HealthModule,
  ],
  providers: [...contractProviders, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
