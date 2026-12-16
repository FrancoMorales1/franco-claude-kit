import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import type { Pool } from 'pg';
import { PG_POOL } from '../db/database.module.js';
import { REDIS, type RedisClient } from '../redis/redis.module.js';

const TIMEOUT = '3s';

// Terminus agrega a la respuesta lo que devuelve attempt(): las funciones no devuelven nada
// para no exponer resultados internos (filas, metadata del driver).

@Injectable()
export class InfraHealthIndicators {
  constructor(
    private readonly health: HealthIndicatorService,
    @Inject(PG_POOL) private readonly pool: Pool,
    @Inject(REDIS) private readonly redis: RedisClient,
  ) {}

  database() {
    return this.health
      .check('database')
      .attempt(async () => {
        await this.pool.query('select 1');
      })
      .withTimeout(TIMEOUT);
  }

  cache() {
    return this.health
      .check('redis')
      .attempt(async () => {
        await this.redis.ping();
      })
      .withTimeout(TIMEOUT);
  }
}
