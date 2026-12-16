# {{PROJECT_NAME}}

<!-- Fuente de verdad para cualquier agente (Claude Code vía CLAUDE.md, Cursor, Codex, Copilot). Menos de 120 líneas:
el detalle va en docs/ARCHITECTURE.md, en las reglas de .claude/rules/ y en los tickets. -->

## Qué es

<!-- Completar en el setup: 2-3 líneas. Qué resuelve, para quién, estado. -->

## Stack

<!-- Completar en el setup: lenguajes, frameworks, base de datos, versiones principales. -->

## Comandos

| Comando          | Qué hace                                                                             |
| ---------------- | ------------------------------------------------------------------------------------ |
| `pnpm verify`    | Formato, lint, tipos, tests unitarios y de integración. Lo corre el hook `pre-push`. |
| `pnpm test`      | Tests unitarios con coverage (falla si baja del umbral).                             |
| `pnpm test:int`  | Tests de integración con Testcontainers (necesita Docker corriendo).                 |
| `pnpm lint`      | ESLint (estilo Airbnb).                                                              |
| `pnpm format`    | Prettier.                                                                            |
| `pnpm typecheck` | TypeScript sin emitir.                                                               |

## Arquitectura

Estado actual en `docs/ARCHITECTURE.md`; decisiones en `docs/decisions/`. Invariantes del proyecto:

<!-- Completar con las 5-10 reglas que no se negocian (capas, validación en el borde, manejo de errores...). -->

## Reglas de trabajo

Están en `.claude/rules/franco-kit/` y Claude Code las carga solas en cada sesión:

- `.claude/rules/franco-kit/core/workflow.md`: inicio de sesión, ticket → worktree → PR, release, hotfix y definición de terminado.
- `.claude/rules/franco-kit/core/tdd.md`: TDD y permisos sobre tests.
- `.claude/rules/franco-kit/core/verification.md`: bucle de verificación estática (hooks y `pnpm verify`).
- `.claude/rules/franco-kit/core/git-conventions.md`: formatos de branch, commit y PR, y lo que bloquean los hooks.
- `.claude/rules/franco-kit/core/memory-and-tickets.md`: bitácora y tickets.

Vienen de [franco-kit](https://github.com/FrancoMorales1/franco-claude-kit) y no se editan acá: los cambios se hacen en la librería y se traen con `/franco-kit:rules update` (el lock `.claude/franco-kit.json` detecta si alguna se editó en el proyecto). Las reglas propias de este proyecto van en `.claude/rules/`, fuera de `franco-kit/`. Otros agentes: `.cursor/rules/` se genera con `node <franco-kit>/src/cli.mjs export cursor-rules`.
