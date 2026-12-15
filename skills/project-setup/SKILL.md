---
name: project-setup
description: Crea un proyecto nuevo con la base de calidad de Franco (lint, formato, hooks de git, Conventional Commits, verify, TDD, specs) y un preset de stack (next-nest para web full-stack TypeScript, python-uv para servicios y CLIs en Python). Usar al iniciar un repositorio nuevo o al pedir "el preset" / "la regla de preset".
---

# Setup de proyecto

1. **Preguntá el preset** si no está claro: `next-nest` (web + API TypeScript) o `python-uv` (servicio/CLI Python).
   Si ninguno encaja, aplicá solo la base y proponé las librerías en la spec antes de instalar.
2. Aplicá **la base** (abajo) + el preset (`presets/<preset>.md`), en ese orden.
3. Instalá **las versiones estables actuales** (consultá Context7 / la documentación oficial; no versiones de memoria).
4. Aplicá la arquitectura de contexto: skill `context-architecture` (AGENTS.md, reglas por ruta, hooks, specs).
5. Primer ciclo completo para validar: un test trivial en rojo → verde, `verify` en verde, primer commit
   `chore: project setup`.

## Base (todos los proyectos)
- **Git**: `main` protegida; ramas `feat/*`, `fix/*`, `chore/*`; **Conventional Commits** validados (commitlint en
  JS; `commitizen`/hook en Python).
- **Hooks de git** (Husky + lint-staged en JS; `pre-commit` en Python): formato + lint de lo staged en `pre-commit`,
  `commit-msg` con commitlint. Nada pesado en pre-commit: la verificación completa va en CI.
- **Lint + formato**: estilo Airbnb + Prettier (JS/TS); Ruff (Python).
- **Un comando de verificación**: `verify` (lint + tipos + tests + build + código muerto) y `verify:fast`
  (lint + tipos). CI corre `verify` en cada PR.
- **TDD** desde el primer commit (skill `tdd-loop`); cobertura como señal, no como objetivo.
- **Bitácora y tickets**: `CHANGELOG.md` (Keep a Changelog, sección *Unreleased*), specs en `docs/specs/`, ADRs en
  `docs/decisions/`; las tareas viven en GitHub Issues enlazadas desde la spec.
- **Config y secretos**: `.env.example` versionado; un módulo de config que valida las variables al arrancar (zod/pydantic).
- `README.md` con: qué es, cómo correrlo, cómo testear, cómo deployar.
- `.editorconfig`, `.gitignore` adecuado, licencia si es público.

## Presets
- [`presets/next-nest.md`](presets/next-nest.md) — Next.js + NestJS + zod, MUI, TanStack Query, RHF, GSAP, MSW,
  Playwright, Stryker, knip.
- [`presets/python-uv.md`](presets/python-uv.md) — uv, Ruff, Pyright, pytest, pydantic.
