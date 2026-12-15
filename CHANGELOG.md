# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado semántico del plugin.

## [0.1.0] - 2026-12-15
### Agregado
- Plugin `franco-kit` y marketplace propio.
- Instrucciones globales (`global/CLAUDE.md`) y regla global de tests.
- Skills: `tdd-loop`, `static-check-loop`, `spec-loop`, `context-architecture`, `project-setup` (presets
  `next-nest` y `python-uv`), `ui-verify`.
- Subagente `goldfish-reviewer`.
- Hook `guard.py`: secretos, `git push --force` y `--no-verify`.
- Plantilla de arquitectura de contexto para repos (`templates/project`) con reglas por ruta, hooks de formato y
  verificación, specs vivas, ADRs y MCP de Postgres de solo lectura.
- Scripts `kit-install`, `kit-init` y `kit-export` (skills para otros agentes, zips para claude.ai, reglas para Cursor).
- Documentación: arquitectura de contexto, herramientas de terceros, uso con otros agentes.
