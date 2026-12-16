
## Monorepo

| Carpeta           | Qué es                                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| `apps/web`        | Next.js (App Router) + MUI. Tests con Vitest, Testing Library y MSW.   |
| `apps/api`        | NestJS (ESM) + Drizzle. Tests unitarios y de integración con Vitest.   |
| `packages/shared` | `@repo/shared`: schemas Zod y tipos de los contratos entre web y API.  |

| Comando                          | Qué hace                                                        |
| -------------------------------- | --------------------------------------------------------------- |
| `pnpm knip`                      | Archivos, exports y dependencias sin uso (corre en `verify`)    |
| `pnpm test:e2e`                  | Playwright contra la app compilada (necesita Postgres y Redis)  |
| `pnpm test:mutation`             | Stryker en los tres paquetes (lento: corre semanal en CI)       |
| `pnpm --filter api db:generate`  | Migración nueva a partir de `src/db/schema.ts`                  |
| `pnpm --filter api db:migrate`   | Aplica las migraciones pendientes a `DATABASE_URL`              |

- `pnpm dev` levanta todo (antes: `docker compose up -d` para Postgres y Redis locales, y `pnpm --filter api db:migrate`). API en `:4000` (Swagger en `/docs`), web en `:3000`.

Reglas del preset (también en `.claude/rules/franco-kit/`):

- `.claude/rules/franco-kit/next-nest/contracts.md`: contratos Zod obligatorios en cada endpoint.
- `.claude/rules/franco-kit/next-nest/monorepo.md`: dependencias, parches y mutation testing.
- `.claude/rules/franco-kit/next-nest/api.md`: convenciones de la API (se carga al tocar `apps/api/`).
- `.claude/rules/franco-kit/next-nest/web.md`: convenciones de la web (se carga al tocar `apps/web/`).
