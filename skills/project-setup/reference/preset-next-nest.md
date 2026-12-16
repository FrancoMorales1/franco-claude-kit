# Preset next-nest: Next.js + NestJS + Zod en monorepo pnpm

```
apps/web          Next.js (App Router, src/, MUI; sin Tailwind)
apps/api          NestJS (ESM, Vitest, Drizzle, pino, Swagger)
packages/shared   @repo/shared: contratos Zod compilados a dist/
```

Turborepo orquesta `build`, `typecheck`, `test`, `test:int`, `test:e2e`, `test:mutation` y `dev`. Lint, formato y knip corren una sola vez desde la raíz.

## Qué trae

| Área    | Librerías                             | Dónde / cómo                                                                       |
| ------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| API     | Drizzle ORM + drizzle-kit, `pg`       | `src/db/` (tokens `DB` y `PG_POOL`), migraciones en `apps/api/drizzle/`            |
| API     | `redis`                               | `src/redis/` (token `REDIS`)                                                       |
| API     | nestjs-pino (+ pino-pretty en dev)    | Logs JSON con `x-request-id`; los probes de health no se loguean                   |
| API     | helmet, CORS, @nestjs/throttler       | `src/app.setup.ts` y `app.module.ts` (100 req/min por IP)                          |
| API     | @nestjs/swagger                       | OpenAPI generado desde los schemas Zod; `/docs` y `/docs-json` fuera de producción |
| API     | @nestjs/terminus                      | `GET /health/live` y `GET /health/ready` (Postgres + Redis, 503 si falla)          |
| Web     | MUI 9 + Emotion, @mui/material-nextjs | `src/theme.ts`, `src/app/layout.tsx` (CSS layers, modo claro/oscuro sin parpadeo)  |
| Web     | TanStack Query                        | `src/app/providers.tsx`, `src/lib/query-client.ts`                                 |
| Web     | React Hook Form + @hookform/resolvers | `src/components/form/` (`useZodForm`, `FormTextField`)                             |
| Web     | GSAP + @gsap/react, Lenis             | `src/lib/gsap.ts`, `src/components/motion/` (respetan `prefers-reduced-motion`)    |
| Web     | @t3-oss/env-nextjs                    | `src/env.ts`, validado al arrancar desde `next.config.ts`                          |
| Testing | MSW 3, user-event, faker              | `apps/web/src/test/`; los mocks pasan por los schemas de `@repo/shared`            |
| Testing | Playwright                            | `apps/web/e2e/`, job `e2e` en CI con Postgres y Redis como services                |
| Testing | Stryker (vitest-runner)               | `stryker.config.mjs` en cada paquete, workflow semanal `mutation.yml`              |
| Tooling | pnpm catalogs, knip, `pnpm patch`     | `pnpm-workspace.yaml`, `knip.json` (corre en `verify`), sección 5                  |

## 1. Raíz

1. Base, pasos 1 y 2 de `reference/base.md`, con estos cambios:
   - **Primero** copiar `templates/next-nest/pnpm-workspace.yaml` (trae el catálogo de versiones compartidas).
   - Dependencias de raíz con `pnpm add -Dw ...`, **sin** `vitest`, `@vitest/coverage-v8` ni `testcontainers` (van en cada paquete), y con `typescript@catalog: @types/node@catalog:` en vez de versión explícita. Agregar `turbo knip`.
   - No copiar `templates/base/standalone/`.
2. Copiar el resto de `templates/next-nest/` a la raíz, **excepto** `apps/` y `AGENTS.preset.md`: `.mcp.json` (Postgres de solo lectura para el agente, ver abajo), `turbo.json`, `knip.json`, `eslint.config.mjs`, `docker-compose.yml`, `.env.example` (reemplaza al de la base), `.github/workflows/ci.yml` (reemplaza al de la base: agrega el job `e2e` y crea `.env` antes de `verify`), `.github/workflows/mutation.yml` y `packages/shared/`. Los archivos de `templates/next-nest/apps/{api,web}` se copian encima de lo que generan los CLIs, en los pasos 2 y 3 (si la carpeta existe antes, el CLI de Nest falla).
3. **Catálogo**: actualizar cada versión de `catalog:` en `pnpm-workspace.yaml` a la última (`npm view <paquete> version`), salvo `typescript`, que va con el máximo que acepta typescript-eslint (ver "Reglas del setup" en `SKILL.md`).
4. `cp .env.example .env` (lo necesitan `next typegen` y `next build`, que validan las variables de la web).
5. Scripts de la raíz:
   ```jsonc
   {
     "postinstall": "turbo run build --filter=@repo/shared",
     "dev": "turbo run dev",
     "build": "turbo run build",
     "format": "prettier --write .",
     "format:check": "prettier --check .",
     "lint": "eslint . --cache",
     "typecheck": "turbo run typecheck",
     "knip": "knip",
     "test": "turbo run test",
     "test:int": "turbo run test:int",
     "test:e2e": "turbo run test:e2e",
     "test:mutation": "turbo run test:mutation",
     "verify": "pnpm format:check && pnpm lint && pnpm typecheck && pnpm knip && pnpm test && pnpm test:int"
   }
   ```
   `postinstall` compila `@repo/shared` después de cada `pnpm install` (con caché de turbo): su `exports` apunta a `dist/`, y sin compilar ESLint no resuelve `@repo/shared` en un clon nuevo, en un worktree nuevo ni en CI (donde lint corre antes que typecheck). `test:e2e` y `test:mutation` quedan fuera de `verify`: E2E corre como job aparte en CI y mutation testing una vez por semana.

## 2. API (`apps/api`)

Generar con el CLI y después copiar encima `templates/next-nest/apps/api/` (`cp -rT`):

```bash
cd apps && pnpm dlx @nestjs/cli@latest new api --package-manager pnpm --skip-git --skip-install --strict && cd ..
```

El CLI de Nest 12 genera un proyecto ESM con Vitest, oxlint, Prettier y un `AGENTS.md`. Ajustes:

1. **Lint y formato** centralizados en la raíz: borrar `apps/api/.oxlintrc.json` y `apps/api/.prettierrc`; quitar `oxlint`, `oxlint-tsgolint` y `prettier` de devDependencies y los scripts `lint` y `format`.
2. **Servicios externos de Nest** (según la respuesta del paso 2 de SKILL.md; default: quitar):
   - `@nestjs/observe` (telemetría en observe.nestjs.com): quitar la dependencia, `ObserveModule`/`ObserveInstrument` de `app.module.ts` y `main.ts`, y la sección "Production data: NestJS Observe" de `apps/api/AGENTS.md`.
   - `@nestjs/mau` (plataforma de deploy): quitar la dependencia y el script `deploy`.
   - No correr `npx @nestjs/observe link` ni `npx @nestjs/skills add` salvo que el usuario lo pida.
3. **Ejemplo del CLI**: borrar `src/app.controller.ts`, `src/app.service.ts`, `src/app.controller.spec.ts`, `test/app.e2e-spec.ts` y `vitest.config.e2e.ts`. Su `getHello()` devuelve un string sin contrato y no pasaría `contract-coverage.spec.ts`. Lo reemplaza `src/health/`.
4. **Templates**: `src/` completo (`app.module.ts`, `app.setup.ts`, `main.ts`, `common/`, `config/`, `db/`, `redis/`, `health/`), `test/`, `drizzle.config.ts`, `stryker.config.mjs`, `vitest.config.ts` y `vitest.config.int.ts` vienen del preset. Si el usuario conserva Observe, mantener su import en `app.module.ts` y `main.ts`.
5. **Scripts** de `apps/api/package.json`: quitar `test:e2e` y `test:cov`, y dejar además:
   ```jsonc
   {
     "dev": "nest start --watch",
     "start:prod": "node dist/main.js",
     "typecheck": "tsc --noEmit",
     "test": "vitest run --coverage",
     "test:int": "vitest run --config vitest.config.int.ts",
     "test:mutation": "stryker run",
     "db:generate": "drizzle-kit generate",
     "db:migrate": "drizzle-kit migrate",
     "db:studio": "drizzle-kit studio"
   }
   ```
   (`start:prod` lo usa Playwright para levantar la API compilada.)
6. **Dependencias**:
   ```bash
   pnpm --filter api add zod@catalog: '@repo/shared@workspace:*' drizzle-orm pg redis \
     nestjs-pino pino pino-http helmet @nestjs/throttler @nestjs/swagger @nestjs/terminus
   pnpm --filter api add -D typescript@catalog: @types/node@catalog: vitest@catalog: \
     @vitest/coverage-v8@catalog: @stryker-mutator/core@catalog: @stryker-mutator/vitest-runner@catalog: \
     drizzle-kit @types/pg @testcontainers/postgresql @testcontainers/redis pino-pretty
   pnpm --filter api remove @types/express source-map-support
   ```
   `@types/express` y `source-map-support` vienen del CLI y no se usan (knip los marca). No usar `@nestjs/drizzle`: está abandonado (0.0.x); `src/db/database.module.ts` hace lo mismo en 30 líneas.
7. **Migración inicial** (deja creado `drizzle/meta/_journal.json`; sin él, `test:int` falla porque el migrador no encuentra migraciones):
   ```bash
   pnpm --filter api exec drizzle-kit generate --custom --name=init
   ```

## 3. Web (`apps/web`)

```bash
pnpm create next-app@latest apps/web --ts --no-tailwind --app --src-dir --import-alias "@/*" \
  --use-pnpm --skip-install --disable-git --no-agent-feedback --yes
```

Sin Tailwind: MUI trae su sistema de estilos (`sx`, `styled`, tema). Revisar `--help` si cambió alguna opción. Ajustes:

1. **Lint** centralizado en la raíz: borrar `apps/web/eslint.config.mjs`, quitar `eslint` y `eslint-config-next` de devDependencies y el script `lint`. Quitar también el campo `packageManager` (lo define la raíz).
2. Conservar `apps/web/AGENTS.md` (notas de la versión de Next para agentes).
3. Borrar `src/app/globals.css` y `src/app/page.module.css` (los reemplazan `CssBaseline` y el tema de MUI).
4. **Templates**: `next.config.ts` (reemplaza al del CLI; si el CLI trae opciones que el template no tiene, conservarlas), `load-root-env.ts`, `src/` (`env.ts`, `theme.ts`, `app/layout.tsx`, `app/providers.tsx`, `app/page.tsx`, `components/`, `features/`, `lib/`, `test/`), `e2e/`, `playwright.config.ts`, `stryker.config.mjs`, `vitest.config.mts` y `vitest.setup.ts`. Reemplazar `{{PROJECT_NAME}}` en `layout.tsx` y `page.tsx`.
5. **Scripts**:
   ```jsonc
   {
     "typecheck": "next typegen && tsc --noEmit",
     "test": "vitest run --coverage",
     "test:e2e": "playwright test",
     "test:mutation": "stryker run"
   }
   ```
   `next typegen` genera tipos globales como `LayoutProps` en `.next/types`; sin él, el typecheck falla. La web no tiene `test:int` (turbo la saltea).
6. **Dependencias**:
   ```bash
   pnpm --filter web add zod@catalog: '@repo/shared@workspace:*' @mui/material @mui/material-nextjs \
     @emotion/react @emotion/styled @emotion/cache @tanstack/react-query react-hook-form \
     @hookform/resolvers gsap @gsap/react lenis @t3-oss/env-nextjs
   pnpm --filter web add -D typescript@catalog: @types/node@catalog: vitest@catalog: \
     @vitest/coverage-v8@catalog: @faker-js/faker@catalog: @stryker-mutator/core@catalog: \
     @stryker-mutator/vitest-runner@catalog: @vitejs/plugin-react jsdom @testing-library/react \
     @testing-library/dom @testing-library/jest-dom @testing-library/user-event msw @playwright/test
   ```
7. **Navegador de Playwright**: no se descarga en el setup (son ~150 MB). En el reporte final indicarle al usuario que corra `pnpm --filter web exec playwright install chromium`, o que use el Chrome que ya tenga instalado con `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e`. CI lo instala solo.
8. **GSAP**: la licencia "Standard no-charge" permite uso comercial; la única restricción es no usarlo en herramientas que compitan con Webflow. Mencionarlo en el reporte si el proyecto es un builder visual.

## 4. Shared (`packages/shared`)

Viene completo del template, con las dependencias en `catalog:`. No hay que instalar nada aparte: alcanza con el `pnpm install` final.

Se compila a `dist/` (lo consumen Nest en runtime y Next). Turbo lo compila antes de `typecheck`, `test` y `dev` de las apps (`dependsOn: ["^build"]`); en `pnpm dev` queda en `tsc --watch`.

## 5. Parches a dependencias (`pnpm patch`)

No se usa `patch-package`: pnpm trae parches nativos y el propio README de patch-package dice que con pnpm no hace falta. Flujo:

```bash
pnpm patch <paquete>@<versión>          # copia el paquete a una carpeta temporal y muestra la ruta
# editar los archivos en esa carpeta
pnpm patch-commit '<ruta que mostró>'   # genera patches/<paquete>@<versión>.patch
```

`patch-commit` registra el parche en `patchedDependencies` (en `package.json` de la raíz con pnpm 9; en `pnpm-workspace.yaml` con pnpm 10 o más) y el lockfile guarda su hash, así que se aplica en cada `pnpm install`, también en CI. Commitear `patches/` junto con ese cambio y registrar el motivo en la bitácora. Al actualizar el paquete, pnpm avisa si el parche ya no aplica.

## 6. AGENTS.md

Agregar el contenido de `templates/next-nest/AGENTS.preset.md` al final del `AGENTS.md` de la raíz y completar "Stack" con las versiones instaladas. Después importar las reglas del preset:

```bash
node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" rules add next-nest
```

`contracts.md` y `monorepo.md` se cargan siempre; `api.md` y `web.md` solo cuando Claude toca archivos de `apps/api/` o `apps/web/`.

## 7. Verificación del preset

```bash
pnpm install
pnpm format        # una vez, por los archivos que generaron los CLIs
pnpm verify
pnpm build
```

Tienen que pasar enteros. Si hay Docker, probar también el E2E: `docker compose up -d && pnpm --filter api db:migrate && pnpm test:e2e`.

Probado de punta a punta el 2026-12-08 (corrida limpia siguiendo este archivo y `verify` desde un `git clone` nuevo) con Nest 12.6, Next 16.5, MUI 9.6, Drizzle 0.45, Zod 4.6, Vitest 5.1, MSW 3.0, Playwright 1.65, Stryker 10.1, TypeScript 6.0.3, ESLint 9.39, airbnb-extended 3.3 y pnpm 9.15. Sin Docker en esa máquina, `test:int` y el E2E se verificaron contra Postgres (PGlite por socket) y Redis locales: migraciones aplicadas, `/health/ready` en verde, la web mostrando "API: ok" sin errores de consola. Mutation score: shared 100%, web 83%, API 75%. Puntos que suelen fallar:

- `Unable to resolve path to module '@repo/shared'` en lint: falta el `postinstall` de la raíz (o correr `pnpm install` otra vez).
- `contract-coverage.spec.ts` falla: algún controller del CLI quedó sin borrar, o le falta schema a un endpoint.
- `app.spec.ts` › "todos los endpoints documentan su respuesta": el endpoint usa `@SerializeOptions` suelto en vez de `@Returns`.
- `❌ Invalid environment variables` en `typecheck` o `build` de la web: falta `.env` en la raíz (`cp .env.example .env`).
- `test:int` con `Can't find meta/_journal.json`: falta la migración inicial (paso 2.7).
- `Cannot find name 'LayoutProps'` en web: falta `next typegen` en el script `typecheck`.
- Tests de web con `matchMedia is not a function` o `ResizeObserver is not defined`: `vitest.setup.ts` tiene que instalar los stubs de `src/test/browser-apis.ts` antes de importar nada que use GSAP.
- MSW 3 usa `onUnhandledFrame`; la opción vieja `onUnhandledRequest` se ignora sin avisar (lo cubre `src/test/msw/server.spec.ts`).
- knip marca dependencias sin uso: quitarlas; marca exports sin uso: dejar de exportarlos, o `/** @public */` si son API pensada para después.
- ESLint marca archivos de `.claude/hooks/` o configs de la raíz: corregir el código, no apagar reglas en bloque.
- `test:int` sin Docker: falla con `Could not find a working container runtime strategy`. Es esperado; queda como pendiente.

## 7. Postgres para el agente (MCP)

`.mcp.json` registra [`postgres-mcp`](https://github.com/crystaldba/postgres-mcp) en modo `restricted` (solo lectura,
con límites de tiempo): el agente puede inspeccionar el esquema y los datos de desarrollo sin poder escribir.
Toma `DATABASE_URL` del entorno de la sesión (no del `.env`): exportarla antes de abrir Claude Code, o con direnv.
Necesita `uv` instalado. Nunca apuntarlo a producción.
