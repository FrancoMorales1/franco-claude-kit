import { Global, Inject, Logger, Module, type OnApplicationShutdown } from '@nestjs/common';
import { createClient } from 'redis';
import { ENV, type Env } from '../config/env.js';

export const REDIS = Symbol('REDIS');
async function connectRedis(env: Env) {
  const logger = new Logger('Redis');
  const client = createClient({ url: env.REDIS_URL });
  // Sin este listener un corte de conexión tira abajo el proceso.
  client.on('error', (error: unknown) => logger.error(error));
  await client.connect();
  return client;
}

export type RedisClient = Awaited<ReturnType<typeof connectRedis>>;

/** Cliente de Redis conectado. Inyectar con @Inject(REDIS) private readonly redis: RedisClient. */
@Global()
@Module({
  providers: [{ provide: REDIS, inject: [ENV], useFactory: connectRedis }],
  exports: [REDIS],
})
export class RedisModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS) private readonly redis: RedisClient) {}

  async onApplicationShutdown(): Promise<void> {
    if (this.redis.isOpen) await this.redis.close();
  }
}
