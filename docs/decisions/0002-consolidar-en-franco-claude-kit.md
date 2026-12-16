# 0002. Un solo repo: franco-claude-kit (plugin `franco-kit`)

- Fecha: 2026-12-15 21:42 -0300
- Estado: aceptada
- Ticket: T-003

## Contexto

Convivían dos repos: `agents-library` (privado; plugin con `project-setup`, reglas importables con lock y hooks) y
`franco-claude-kit` (público; arquitectura de contexto, bucles TDD/estático/specs, herramientas de terceros y
portabilidad a Cursor y Codex). Se superponían (TDD, guard de secretos, project-setup) y en algunos puntos se
contradecían: specs vivas en `docs/specs/` contra tickets y bitácora; ramas desde `main` contra `development` y
worktrees. Además el kit tenía `bin/` en la raíz, lo que impide instalar el plugin en claude.ai y Cowork (ADR 0001).

## Decisión

- Todo vive en `franco-claude-kit`; el plugin y el marketplace se llaman `franco-kit`. Se mantiene el diseño de
  agents-library (ADR 0001): plugin en la raíz, reglas copiadas con lock, hooks copiados al proyecto, sin `bin/`.
- **Memoria de trabajo**: tickets + bitácora + ADRs (de agents-library). Los tickets cumplen el rol de "specs vivas"
  (criterios de aceptación, tests planeados, estado); se suma `docs/ARCHITECTURE.md` para el estado de la arquitectura.
- **Portabilidad**: el template genera `AGENTS.md` como fuente de verdad y `CLAUDE.md` lo importa.
- **Bucle estático**: hooks `format.mjs` (PostToolUse) y `verify.mjs` (Stop) más la regla `core/verification.md`.
- Se descartan del kit v0.1: las skills `tdd-loop`, `static-check-loop` y `spec-loop` (cubiertas por reglas
  siempre activas), la reconstrucción de `project-setup` y los scripts Python (`bin/`, `hooks/guard.py`).
- Lo que antes eran scripts pasa al CLI: `node src/cli.mjs install` y `node src/cli.mjs export`.
- El repo es público: el contenido es genérico y secretlint corre en CI.

## Alternativas consideradas

- Consolidar en agents-library: era el repo más maduro, pero Franco eligió `franco-claude-kit` como nombre y lugar.
- Mantener los dos con responsabilidades separadas: igual había que sacar lo que chocaba, y dos plugins suman
  descripciones de skills al contexto y dos lugares para actualizar.

## Consecuencias

- **Major (2.0.0)**: cambian el id del plugin (`franco-kit@franco-kit`), el directorio de reglas
  (`.claude/rules/franco-kit/`) y el lock (`.claude/franco-kit.json`). Un proyecto que usaba agents-library se migra
  renombrando ese directorio y ese lock, y actualizando `extraKnownMarketplaces`/`enabledPlugins` en su
  `.claude/settings.json`.
- `agents-library` queda archivado (lo archiva Franco).
