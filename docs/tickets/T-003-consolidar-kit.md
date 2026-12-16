---
id: T-003
title: Consolidar agents-library y franco-claude-kit en un solo repo
status: done # open | in-progress | done | cancelled
type: feat # feat | fix | refactor | perf | test | docs | build | ci | chore
created: 2026-12-15 21:42 -0300
updated: 2026-12-15 21:42 -0300
branch: jarvis/feat/T-003-consolidar-kit
pr: https://github.com/FrancoMorales1/franco-claude-kit/pull/1
---

## Contexto

Había dos repos con propósitos superpuestos: `agents-library` (project-setup, reglas importables, hooks) y
`franco-claude-kit` (arquitectura de contexto, bucles, herramientas de terceros, portabilidad). Con los dos plugins
instalados el agente recibía instrucciones que chocaban (specs vs tickets, ramas). Franco pidió juntarlos en
`franco-claude-kit`. Ver ADR 0002.

## Criterios de aceptación

- [x] Un solo plugin `franco-kit` con project-setup, rules, context-architecture, ui-verify y goldfish-reviewer
- [x] Reglas en `.claude/rules/franco-kit/` con lock `.claude/franco-kit.json`; regla nueva `core/verification.md`
- [x] Template base: `AGENTS.md` como fuente de verdad, `CLAUDE.md` con `@AGENTS.md`, `docs/ARCHITECTURE.md`
- [x] Hooks del bucle de verificación (`format.mjs`, `verify.mjs`) y `guard-bash` bloquea leer secretos
- [x] CLI: `install` (por dispositivo) y `export` (skills y reglas para otros agentes)
- [x] Instrucciones globales, docs de arquitectura, herramientas y otros agentes
- [x] `pnpm verify` en verde

## Tests planeados

- `tests/loop-hooks.test.mjs`: format (prettier/eslint falsos, errores devueltos) y verify (falla, pasa, sin bucle)
- `tests/hooks.test.mjs`: guard-bash bloquea leer secretos y deja copiar el `.env`
- `tests/kit.test.mjs`: install (dry-run, opcionales, enlace global sin pisar, fallas) y export (skills, cursor-rules)
- `tests/branch-name.test.mjs`: formato con prefijo `jarvis/` y template igual al del repo

## Notas

- Jarvis solo puede pushear ramas `jarvis/*`: `check-branch-name.sh` acepta ese prefijo.
