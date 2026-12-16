---
paths:
  - 'apps/api/**'
---

# API (NestJS)

- **Base de datos**: tablas en `src/db/schema.ts` (Drizzle, columnas en snake_case automático). Después de cambiar el schema: `pnpm --filter api db:generate`, revisar el SQL generado en `apps/api/drizzle/` y commitearlo. Una migración ya mergeada no se edita: se agrega otra. Inyectar con `@Inject(DB) private readonly db: Database`.
- **Redis**: `@Inject(REDIS) private readonly redis: RedisClient`.
- **Variables de entorno**: agregarlas al schema de `src/config/env.ts` y a `.env.example`; leerlas con `@Inject(ENV) private readonly env: Env`. Nunca `process.env` suelto.
- **Logs**: `private readonly logger = new Logger(MiClase.name)` de `@nestjs/common` (sale por pino, en JSON y con el request id). Nada de `console.log`. No loguear datos personales ni secretos.
- **Seguridad**: helmet, CORS (`CORS_ORIGIN`) y rate limit global ya están activos. `@SkipThrottle()` solo para health checks y webhooks.
- **Health**: `/health/live` (el proceso responde) y `/health/ready` (Postgres y Redis). Una dependencia nueva de infraestructura suma su indicador en `src/health/health.indicators.ts`.
- **Tests**: `test/app.spec.ts` levanta la app completa con Postgres y Redis falsos (`createApp` + `fakeInfra` de `test/support/app.ts`): usarlo para probar endpoints sin Docker. Los `*.int-spec.ts` usan Testcontainers y aplican las migraciones reales.
