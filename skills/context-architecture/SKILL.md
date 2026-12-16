---
name: context-architecture
description: Arma o actualiza la arquitectura de contexto de un repositorio que ya existe o que no es del preset (cualquier stack) — AGENTS.md, CLAUDE.md, docs/ARCHITECTURE.md, reglas por ruta, hooks del bucle de verificación, tickets y bitácora, MCP — siguiendo el modelo de franco-kit y adaptado a lo que el repo realmente usa. Usar al integrar franco-kit en un proyecto existente, cuando el contexto del repo quedó desactualizado o cuando el agente pide "aplicá la arquitectura de contexto".
---

# Arquitectura de contexto para un repo

Para un proyecto **nuevo** TypeScript usá `/franco-kit:project-setup` (ya deja todo esto). Esta skill es para
repos existentes o de otros stacks. Modelo completo: `${CLAUDE_PLUGIN_ROOT}/docs/context-architecture.md`.

| Capa               | Dónde                                                    | Se carga                     |
| ------------------ | -------------------------------------------------------- | ---------------------------- |
| 1. Invariantes     | `AGENTS.md` (+ `CLAUDE.md` con `@AGENTS.md`)             | siempre                      |
| 2. Reglas por ruta | `.claude/rules/` (importadas en `franco-kit/` + propias) | al tocar esos archivos       |
| 3. Carga semántica | skills, `docs/ARCHITECTURE.md`, ADRs                     | si la tarea coincide         |
| Enforcement        | hooks de `.claude/settings.json`, hooks de git, CI       | siempre                      |
| Memoria de trabajo | `docs/tickets/`, `docs/memory/LOG.md`, `docs/decisions/` | al empezar sesión (workflow) |

## Procedimiento

Antes de tocar nada: `git status` limpio y una branch de trabajo (no `main` ni `development`).

1. **Relevar** (leer, no suponer): manifiestos y lockfiles, estructura de carpetas, configs de lint/tests/CI,
   README y docs, `git log --oneline -30`, `.claude/` y `CLAUDE.md`/`AGENTS.md` existentes. Reportá en una tabla qué
   capas existen, cuáles faltan y qué contradice el modelo.
2. **Reglas de trabajo**: `node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" rules add core` (y `next-nest` si el repo es de
   ese preset). Si el proyecto tiene un flujo distinto (por ejemplo, sin rama `development`), no lo cambies sin
   preguntar: escribí una regla propia en `.claude/rules/flujo.md` que diga cómo es y por qué.
3. **`AGENTS.md`** (fuente de verdad, la leen Claude, Cursor, Codex y Copilot), menos de 120 líneas:
   qué es, stack con versiones reales, mapa del repo (solo lo que importa), tabla de comandos (**corré cada uno**
   para confirmar que funciona), invariantes del proyecto (5-10) y lo que está fuera de alcance para el agente.
   Si ya hay un `CLAUDE.md` con ese contenido, movelo a `AGENTS.md` y dejá en `CLAUDE.md`:
   `@AGENTS.md` + solo lo específico de Claude Code. Plantilla:
   `${CLAUDE_PLUGIN_ROOT}/skills/project-setup/templates/base/AGENTS.md`.
4. **`docs/ARCHITECTURE.md`**: estado actual (capas y dependencias, manejo de errores, datos, configuración,
   testing). Plantilla: `${CLAUDE_PLUGIN_ROOT}/skills/project-setup/templates/base/docs/ARCHITECTURE.md`.
   Lo que no esté decidido queda como pregunta abierta para el usuario: no inventes arquitectura.
5. **Reglas por ruta propias** en `.claude/rules/<área>.md` con `paths:` ajustados a las carpetas reales: una por
   área con convenciones que el agente haría mal sin ellas (validación en el borde, acceso a datos, UI, etc.).
   10-30 líneas, accionables, sin repetir las importadas.
6. **Hooks** (copiar de `${CLAUDE_PLUGIN_ROOT}/skills/project-setup/templates/base/.claude/`):
   `guard-bash`, `protect-tests`, `format` (PostToolUse) y `verify` (Stop), registrados como en el
   `settings.json` del template. `KIT_VERIFY_CMD` = verificación rápida del proyecto (lint + tipos, < 2 min);
   si no existe un script así, proponelo. `format.mjs` usa `node_modules/.bin`; en repos sin Node, adaptá el
   comando al formateador del stack o no lo registres.
7. **Memoria de trabajo**: `docs/tickets/` (README + `_TEMPLATE.md`), `docs/memory/LOG.md` y `docs/decisions/` desde
   `templates/base/docs/`, y la línea `docs/memory/LOG.md merge=union` de
   `templates/base/.gitattributes` (sin ella, dos ramas que agregan entradas a la bitácora chocan). Si hay trabajo
   en curso, creá su ticket.
8. **MCP**: si el repo tiene base de datos de desarrollo, `.mcp.json` con Postgres de solo lectura (ver
   `templates/next-nest/.mcp.json`), con la URL desde una variable de entorno. Nunca producción.
9. **Plugin**: `.claude/settings.json` declara el marketplace `franco-kit` y lo habilita (como el template), así
   otra máquina ofrece instalarlo.
10. **Otros agentes** (si el usuario los usa): `node "${CLAUDE_PLUGIN_ROOT}/src/cli.mjs" export cursor-rules`.
11. **Validar**: en una sesión nueva, pedir "resumí la arquitectura, los comandos y el flujo de este repo". Si la
    respuesta es correcta sin leer código, el contexto está bien. Entrada en la bitácora, ADR si cambió algo de
    arquitectura, y PR (`chore: arquitectura de contexto`).

## Criterios de calidad

- Cada línea responde "¿el agente lo haría mal sin esto?". Si no, se borra.
- Nada que el agente deduzca leyendo el código en un paso (no listar todas las dependencias).
- Lo obligatorio va en hooks o CI, no solo en texto.
- Sin contradicciones entre capas: lo específico gana, pero mejor no repetir.
