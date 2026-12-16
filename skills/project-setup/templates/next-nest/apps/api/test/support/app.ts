import { Controller, Get, type INestApplication, type Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Mock } from 'vitest';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { ENV, loadEnv, type Env } from '../../src/config/env.js';
import { PG_POOL } from '../../src/db/database.module.js';
import { REDIS } from '../../src/redis/redis.module.js';

const TEST_URLS = {
  DATABASE_URL: 'postgres://test:test@localhost:5432/test',
  REDIS_URL: 'redis://localhost:6379',
};

export function testEnv(overrides: NodeJS.ProcessEnv = {}): Env {
  return loadEnv({ NODE_ENV: 'test', ...TEST_URLS, ...overrides });
}

/** Controller de prueba: sirve para verificar lo que aplica a todos los endpoints (rate limit). */
@Controller('__test__')
class ProbeController {
  @Get()
  probe(): string {
    return 'ok';
  }
}

interface ProviderOverride {
  token: symbol | Type;
  value: unknown;
}

interface AppOptions {
  env?: Env;
  /** Reemplazos de providers (por ejemplo PG_POOL y REDIS falsos para tests sin Docker). */
  overrides?: ProviderOverride[];
}

export interface FakeInfra {
  pool: { query: Mock; end: Mock };
  redis: { ping: Mock; isOpen: boolean; close: Mock };
  overrides: ProviderOverride[];
}

/** Levanta la app completa (AppModule + configureApp), igual que main.ts. */
export async function createApp({
  env = testEnv(),
  overrides = [],
}: AppOptions = {}): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule], controllers: [ProbeController] })
    .overrideProvider(ENV)
    .useValue(env);
  for (const { token, value } of overrides) {
    builder = builder.overrideProvider(token).useValue(value);
  }
  const app: INestApplication = (await builder.compile()).createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

/** Postgres y Redis falsos para probar la app sin contenedores. */
export function fakeInfra(): FakeInfra {
  const pool = { query: vi.fn().mockResolvedValue({ rows: [] }), end: vi.fn() };
  const redis = { ping: vi.fn().mockResolvedValue('PONG'), isOpen: false, close: vi.fn() };
  return {
    pool,
    redis,
    overrides: [
      { token: PG_POOL, value: pool },
      { token: REDIS, value: redis },
    ],
  };
}
