# AGENTS.md — <NOMBRE DEL PROYECTO>

> Instrucciones para cualquier agente de código (Claude Code, Cursor, Codex, Copilot…).
> Es la fuente de verdad del proyecto. `CLAUDE.md` solo lo importa y suma lo propio de Claude.
> Mantenelo corto (< 120 líneas): el detalle va en `docs/ARCHITECTURE.md`, en las reglas por ruta y en las specs.

## Qué es
<!-- COMPLETAR: 2-3 líneas. Qué problema resuelve, para quién, estado (MVP / producción). -->

## Stack
<!-- COMPLETAR con versiones reales (leer package.json / pyproject.toml). Ejemplo:
- Web: Next.js 15 (App Router) + MUI + TanStack Query + React Hook Form + zod
- API: NestJS + zod (DTOs) + Prisma + PostgreSQL 16
- Tests: Vitest (unit) · Supertest (integración) · Playwright (E2E) · MSW (mocks HTTP)
- Tooling: pnpm · ESLint + Prettier · Husky + commitlint · knip
-->

## Mapa del repo
<!-- COMPLETAR: solo carpetas de primer y segundo nivel que importan, una línea cada una. -->
```
src/
  ...
docs/
  ARCHITECTURE.md   arquitectura y decisiones vigentes
  specs/            specs vivas por feature (ver docs/specs/README.md)
  decisions/        ADRs
```

## Comandos
| Para qué | Comando |
|---|---|
| Instalar | <!-- pnpm install / uv sync --> |
| Dev | <!-- pnpm dev --> |
| Tests unit | <!-- pnpm test --> |
| Tests de un archivo | <!-- pnpm test path/al/archivo --> |
| Verificación rápida (lint + tipos) | <!-- pnpm verify:fast --> |
| Verificación completa (CI) | <!-- pnpm verify --> |

## Cómo se trabaja acá
1. **Antes de tocar código**: leé la spec activa en `docs/specs/` (o creala con la skill `spec-loop`).
2. **TDD**: primero el test que falla por la razón esperada; después el código mínimo; después refactor (skill `tdd-loop`).
3. **Verificación**: `verificación rápida` tiene que pasar antes de dar algo por terminado (skill `static-check-loop`).
4. **Cerrar**: actualizá la spec (estado y decisiones). Si cambió la arquitectura, un ADR en `docs/decisions/`.

## Invariantes del proyecto
<!-- COMPLETAR con las 5-10 reglas que NO se negocian en este repo. Ejemplos:
- Toda entrada externa (HTTP, colas, env) se valida en el borde con zod; el dominio recibe tipos ya validados.
- El dominio no importa nada de infraestructura (framework, ORM, HTTP).
- Errores: el dominio lanza errores tipados (`DomainError` y subclases); el borde los traduce a HTTP. Nunca `catch {}` vacío.
- Migraciones: solo hacia adelante; una migración aplicada no se edita.
- Sin dependencias nuevas sin justificarlas en la spec.
-->

## Reglas por área (se cargan solas al tocar esos archivos)
Ver `.claude/rules/` (Claude) y `.cursor/rules/` (Cursor, generadas con `kit-export cursor-rules`).
<!-- COMPLETAR: listar cada regla y su alcance, p. ej. `backend-api.md` → `src/api/**`. -->

## Fuera de alcance para el agente
- No leer ni editar `.env*` reales, claves ni credenciales.
- No `git push --force`, no push directo a `main`, no `--no-verify`.
- No desactivar tests, reglas de lint ni chequeos de tipos para que algo pase.
<!-- COMPLETAR: lo propio del proyecto (p. ej. no tocar `legacy/`, no correr migraciones contra prod). -->
