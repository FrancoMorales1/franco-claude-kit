import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';
import type { StartedRedisContainer } from '@testcontainers/redis';

// Mismas versiones que docker-compose.yml. Cada contenedor usa un puerto aleatorio,
// así varios worktrees pueden correr tests de integración en paralelo.
const POSTGRES_IMAGE = 'postgres:18-alpine';
const REDIS_IMAGE = 'redis:8-alpine';

export function startPostgres(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer(POSTGRES_IMAGE).start();
}

export function startRedis(): Promise<StartedRedisContainer> {
  return new RedisContainer(REDIS_IMAGE).start();
}
