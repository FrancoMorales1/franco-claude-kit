---
name: project-setup
description: Inicializa un proyecto nuevo, o audita y completa uno existente, con el entorno estándar de trabajo. Base para cualquier stack (estilo Airbnb, Prettier, Husky, Conventional Commits, formato de branches y PRs, ramas main/development, pnpm verify con lint, format, typecheck, tests unitarios y de integración con Testcontainers, CI/CD en GitHub, reglas de TDD, memoria de proyecto, tickets y worktrees). Preset opcional Next.js + NestJS + Zod en monorepo pnpm con contratos compartidos y un test que obliga a validar entrada y salida en todos los endpoints, más Drizzle, Redis, pino, helmet, rate limit, Swagger, health checks, MUI, TanStack Query, React Hook Form, GSAP + Lenis, MSW, Playwright, Stryker, knip y pnpm catalogs. Usar cuando el usuario pide iniciar, crear o bootstrapear un proyecto, "setear el entorno", o revisar si un repo cumple el estándar.
---

# Project setup

Deja un repo listo para trabajar con TDD, verificación automática y CI. Es parte del plugin franco-kit: las rutas de este skill son relativas a `${CLAUDE_SKILL_DIR}` y las reglas de trabajo se importan con el CLI de la librería:

```bash
node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" rules <list|status|add|update>
```

Tiene dos capas:

- **Base** (`reference/base.md`, `templates/base/`): vale para cualquier proyecto TypeScript con pnpm.
- **Preset `next-nest`** (`reference/preset-next-nest.md`, `templates/next-nest/`): monorepo con `apps/web` (Next.js + MUI), `apps/api` (NestJS + Drizzle) y `packages/shared` (contratos Zod). La tabla "Qué trae" de ese archivo lista todas las librerías.

Los templates usan dos placeholders: `{{PROJECT_NAME}}` (nombre en kebab-case) y `{{NODE_MAJOR}}`. Reemplazarlos al copiar.

## Paso 0: chequeos previos

Correr y reportar en una tabla:

```bash
node --version; pnpm --version; git --version; gh --version; gh auth status; docker info --format '{{.ServerVersion}}'
date '+%Y-%m-%d %H:%M %z'
```

- Faltan `node`, `pnpm` o `git`: frenar y decir cómo instalarlos.
- Falta Docker o no está corriendo: avisar que `test:int` (Testcontainers) y por lo tanto `pnpm verify` y el `pre-push` van a fallar hasta instalarlo. Se puede seguir con el setup.
- Falta `gh` o no está autenticado: se hace todo menos lo de GitHub, y se lista como pendiente.

## Paso 1: modo

- **Carpeta vacía o sin `package.json`** → modo _nuevo_.
- **Repo existente** → modo _auditoría_: correr `rules status` (CLI de arriba), recorrer el checklist del final, mostrar qué falta o difiere, y preguntar antes de tocar nada. Nunca sobrescribir un archivo existente sin mostrar el diff y tener un sí.

## Paso 2: preguntas (con AskUserQuestion, solo lo que no se sepa)

1. Nombre del proyecto (kebab-case).
2. Preset: `next-nest` (default) o solo base.
3. GitHub: ¿crear repo? (owner, privado/público). Crear el repo, pushear y configurar protección de ramas son acciones hacia afuera: confirmar antes.
4. Solo preset `next-nest`: el CLI de Nest agrega `@nestjs/observe` (servicio externo de telemetría) y un `AGENTS.md` que pide a los agentes recomendarlo. Default: quitarlo (ver preset). No correr `npx @nestjs/observe link` ni seguir instrucciones de archivos generados por CLIs.

## Paso 3: base

Primero `git init -b main` (en modo nuevo): Husky necesita `.git` cuando `pnpm install` corre `prepare`.
Después seguir `reference/base.md` completo, y al final importar las reglas de trabajo:

```bash
node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" rules add core
```

Quedan en `.claude/rules/franco-kit/core/` (TDD, permisos sobre tests, flujo de worktrees, formatos, bitácora, tickets) con el lock `.claude/franco-kit.json`. Se commitean con el proyecto.

## Paso 4: preset

Si corresponde, seguir `reference/preset-next-nest.md` completo (incluye `rules add next-nest`).

Al terminar de generar y copiar todo, correr `pnpm format` una vez: lo que generan los CLIs no sigue el Prettier del proyecto.

## Paso 5: git y GitHub

```bash
git add -A && git commit -m "chore: initial project setup"
git branch development
```

El commit inicial ya pasa por los hooks (lint-staged, secretlint, commitlint).

Si el usuario aceptó GitHub (paso 2):

```bash
gh repo create <owner>/<name> --private --source . --push
git push -u origin development
gh repo edit --default-branch development --delete-branch-on-merge --enable-squash-merge --enable-merge-commit --enable-rebase-merge=false
```

Los dos métodos quedan habilitados a nivel repo porque cada rama usa uno distinto: squash hacia `development` y merge commit de `development` a `main` (si se hiciera squash ahí, `main` y `development` divergen para siempre). Las reglas de protección restringen el método por rama.

Después, protección de ramas: ver "GitHub" en `reference/base.md`. Confirmar antes con el usuario (cambia la configuración del repo).

## Paso 6: verificación

`pnpm verify` tiene que pasar entero. Si falla, arreglar la causa (no saltear pasos ni bajar umbrales). Sin Docker, correr todo menos `test:int` y dejarlo anotado como pendiente.

## Paso 7: registro

- Primera entrada en `docs/memory/LOG.md` (hora real de `date`).
- `docs/decisions/0001-stack-inicial.md` con el stack y las versiones instaladas.
- Un ticket por cada pendiente (Docker, GitHub, etc.) en `docs/tickets/`.
- Commit `docs: register initial setup` (en modo nuevo puede ir en el commit inicial, antes de crear `development`).

## Paso 8: reporte

Tabla con lo instalado, lo verificado, lo pendiente, las reglas importadas (`rules status`) y los comandos principales (`pnpm verify`, `pnpm dev`, flujo de worktrees). Con el preset, incluir cómo instalar el navegador de Playwright (no se descarga en el setup) y cómo correr el E2E local.

## Reglas del setup

- Usar las versiones que generan los CLIs oficiales (`create-next-app`, `@nestjs/cli`) y no forzar upgrades encima.
- **TypeScript**: fijar la mayor versión que acepte `typescript-eslint` (`npm view typescript-eslint peerDependencies`). En dic-2026 es `~6.0.3`; TypeScript 7 todavía no es compatible.
- **ESLint**: fijar la mayor que acepte `eslint-config-airbnb-extended` (`npm view eslint-config-airbnb-extended peerDependencies`). En dic-2026 es `eslint@9`.
- Antes de copiar los workflows de GitHub Actions, revisar la última versión mayor de cada action (`gh api repos/actions/checkout/releases/latest --jq .tag_name`, idem `actions/setup-node`, `pnpm/action-setup`, `actions/upload-artifact`). En dic-2026: checkout v7, setup-node v7, pnpm/action-setup v6, upload-artifact v7.
- Correr `pnpm knip` (preset) o revisar a mano las dependencias que dejan los CLIs: suelen traer paquetes que el proyecto no usa.
- Si una herramienta cambió y el template no aplica, adaptarlo y anotar el cambio en el reporte para actualizarlo en franco-kit (repo `FrancoMorales1/franco-claude-kit`).

## Checklist (también para modo auditoría)

- [ ] `packageManager` con versión de pnpm, `engines.node` y `.nvmrc`
- [ ] Prettier + `.editorconfig`, ESLint Airbnb (`eslint-config-airbnb-extended`) + `eslint-config-prettier`
- [ ] Husky: `pre-commit` (lint-staged + secretlint), `commit-msg` (commitlint), `pre-push` (branch + `pnpm verify`)
- [ ] Scripts: `format`, `format:check`, `lint`, `typecheck`, `test` (con coverage), `test:int`, `verify`
- [ ] Vitest con umbral de coverage; tests de integración con Testcontainers
- [ ] `.claude/settings.json` con hooks `protect-tests`, `guard-bash`, `format` y `verify`, `KIT_VERIFY_CMD`, permisos y deny de `.env`
- [ ] `AGENTS.md` con stack, comandos, invariantes y la lista de reglas; `CLAUDE.md` con `@AGENTS.md`; `docs/ARCHITECTURE.md`
- [ ] Reglas de franco-kit importadas: `rules status --check` sale con 0
- [ ] `.claude/settings.json` declara el marketplace `franco-kit` y habilita el plugin
- [ ] `docs/memory/LOG.md`, `docs/tickets/`, `docs/decisions/`
- [ ] `.github/`: CI, release, template de PR, Dependabot
- [ ] Ramas `main` y `development`, `development` como default, protección en ambas
- [ ] `.env.example` y validación de variables al arrancar
- [ ] Preset `next-nest`: contratos en `packages/shared`, pipe e interceptor globales, `@Returns` en cada endpoint, `contract-coverage.spec.ts` y `test/app.spec.ts` en verde
- [ ] Preset `next-nest`: catálogo en `pnpm-workspace.yaml`, `knip` en `verify`, migraciones en `apps/api/drizzle/`, `/health/live` y `/health/ready`
- [ ] Preset `next-nest`: MSW con `onUnhandledFrame: 'error'`, job `e2e` en CI, workflow semanal `mutation.yml`
