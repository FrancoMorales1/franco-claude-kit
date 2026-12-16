import type { INestApplication } from '@nestjs/common';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { StartedRedisContainer } from '@testcontainers/redis';
import request from 'supertest';
import { createApp, testEnv } from './support/app.js';
import { startPostgres, startRedis } from './support/containers.js';
import { migrateDatabase } from './support/database.js';

// App completa contra Postgres y Redis reales (Testcontainers). Si falla al arrancar,
// revisar que Docker esté corriendo.
describe('App (Postgres y Redis reales)', () => {
  let postgres: StartedPostgreSqlContainer;
  let redis: StartedRedisContainer;
  let app: INestApplication;

  beforeAll(async () => {
    [postgres, redis] = await Promise.all([startPostgres(), startRedis()]);
    await migrateDatabase(postgres.getConnectionUri());
    app = await createApp({
      env: testEnv({
        DATABASE_URL: postgres.getConnectionUri(),
        REDIS_URL: redis.getConnectionUrl(),
      }),
    });
  });

  afterAll(async () => {
    await app?.close();
    await Promise.all([postgres?.stop(), redis?.stop()]);
  });

  it('las migraciones quedan aplicadas', async () => {
    const { rows } = await app
      .get<import('pg').Pool>((await import('../src/db/database.module.js')).PG_POOL)
      .query('select count(*)::int as n from drizzle.__drizzle_migrations');
    expect(rows[0].n).toBeGreaterThan(0);
  });

  it('GET /health/ready ve Postgres y Redis arriba', async () => {
    const res = await request(app.getHttpServer()).get('/health/ready').expect(200);
    expect(res.body).toMatchObject({
      status: 'ok',
      details: { database: { status: 'up' }, redis: { status: 'up' } },
    });
  });
});
