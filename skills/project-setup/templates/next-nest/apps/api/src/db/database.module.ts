import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { ENV, type Env } from '../config/env.js';
// eslint-disable-next-line import-x/namespace -- schema.ts arranca vacío: borrar esta línea al agregar la primera tabla.
import * as schema from './schema.js';

export const PG_POOL = Symbol('PG_POOL');
/** @public Token del cliente de Drizzle. */
export const DB = Symbol('DB');
export type Database = NodePgDatabase<typeof schema>;

/** Pool de Postgres y cliente de Drizzle. Inyectar con @Inject(DB) private readonly db: Database. */
@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ENV],
      useFactory: (env: Env) => new Pool({ connectionString: env.DATABASE_URL }),
    },
    {
      provide: DB,
      inject: [PG_POOL],
      useFactory: (pool: Pool): Database => drizzle({ client: pool, schema, casing: 'snake_case' }),
    },
  ],
  exports: [PG_POOL, DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
